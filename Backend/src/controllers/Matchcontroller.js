import crypto from "crypto";
import { Match, Trip, DeliveryRequest, Payment, Notification, User } from "../model/Allmodels.js";

// Generate 6-digit OTP
const generateOTP = () => crypto.randomInt(100000, 999999).toString();

// Add to match timeline
const addTimeline = (match, status, note = '') => {
  match.timeline.push({ status, timestamp: new Date(), note });
};

// Send notification helper
const notify = async (recipientId, type, title, message, refs = {}) => {
  await Notification.create({ recipient: recipientId, type, title, message, ...refs });
};

// @desc    Traveler accepts a delivery request
// @route   POST /api/matches/accept
// @access  Private
const acceptRequest = async (req, res) => {
  try {
    const { deliveryRequestId, tripId, agreedPrice } = req.body;

    const [request, trip] = await Promise.all([
      DeliveryRequest.findById(deliveryRequestId),
      Trip.findById(tripId),
    ]);

    if (!request) return res.status(404).json({ message: 'Delivery request not found' });
    if (!trip) return res.status(404).json({ message: 'Trip not found' });

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'This request has already been matched' });
    }
    if (trip.traveler.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'This is not your trip' });
    }
    if (trip.remainingWeightKg < request.weightKg) {
      return res.status(400).json({ message: `Not enough capacity. You have ${trip.remainingWeightKg}kg left` });
    }

    // Create match
    const match = await Match.create({
      sender: request.sender,
      traveler: req.user._id,
      deliveryRequest: request._id,
      trip: trip._id,
      agreedPrice: agreedPrice || request.offeredPrice,
      status: 'pending_sender_confirm',
    });

    addTimeline(match, 'pending_sender_confirm', 'Traveler accepted the request');
    await match.save();

    // Update request and trip
    request.status = 'matched';
    request.matchedTraveler = req.user._id;
    request.matchedTrip = trip._id;
    request.finalPrice = agreedPrice || request.offeredPrice;
    await request.save();

    trip.acceptedRequests.push(request._id);
    trip.remainingWeightKg -= request.weightKg;
    if (trip.remainingWeightKg <= 0) trip.status = 'full';
    await trip.save();

    // Notify sender
    await notify(
      request.sender,
      'request_matched',
      'Someone wants to deliver your package!',
      `A traveler has accepted your delivery request for "${request.itemName}". Confirm and pay to proceed.`,
      { relatedMatch: match._id, relatedRequest: request._id, link: `/matches/${match._id}` }
    );

    req.io?.to(request.sender.toString()).emit('request_matched', {
      matchId: match._id,
      message: 'A traveler accepted your delivery!',
    });

    res.status(201).json({ success: true, match });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sender confirms match (and triggers payment)
// @route   PUT /api/matches/:id/confirm
// @access  Private (sender only)
const confirmMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('deliveryRequest')
      .populate('traveler', 'name');

    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (match.status !== 'pending_sender_confirm') {
      return res.status(400).json({ message: 'Match already confirmed' });
    }

    // Generate pickup OTP
    const pickupOTP = generateOTP();
    match.pickupProof.otp = pickupOTP;
    match.status = 'confirmed';
    addTimeline(match, 'confirmed', 'Sender confirmed. Payment in escrow.');
    await match.save();

    // Notify traveler
    await notify(
      match.traveler._id,
      'match_confirmed',
      'Delivery confirmed!',
      `${match.traveler.name}, the sender confirmed. Pickup OTP will be shared at handover.`,
      { relatedMatch: match._id, link: `/matches/${match._id}` }
    );

    req.io?.to(match.traveler._id.toString()).emit('match_confirmed', {
      matchId: match._id,
    });

    // Return OTP only to sender (they share it with traveler at pickup)
    res.json({ success: true, match, pickupOTP });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Traveler verifies pickup OTP (item received)
// @route   PUT /api/matches/:id/pickup
// @access  Private (traveler only)
const verifyPickupOTP = async (req, res) => {
  try {
    const { otp } = req.body;
    const match = await Match.findById(req.params.id).populate('deliveryRequest');

    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.traveler.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (match.status !== 'confirmed') {
      return res.status(400).json({ message: 'Match not in confirmed state' });
    }
    if (match.pickupProof.otp !== otp) {
      return res.status(400).json({ message: 'Incorrect pickup OTP' });
    }

    // Generate delivery OTP for drop-off
    const deliveryOTP = generateOTP();

    match.pickupProof.otpVerified = true;
    match.pickupProof.verifiedAt = new Date();
    match.deliveryProof.otp = deliveryOTP;
    match.status = 'picked_up';
    addTimeline(match, 'picked_up', 'Item picked up by traveler');
    await match.save();

    // Update delivery request status
    await DeliveryRequest.findByIdAndUpdate(match.deliveryRequest._id, { status: 'in-transit' });

    // Notify sender
    await notify(
      match.sender,
      'item_picked_up',
      'Your item has been picked up!',
      'The traveler has collected your package and is on the way.',
      { relatedMatch: match._id, link: `/matches/${match._id}` }
    );

    req.io?.to(match.sender.toString()).emit('item_picked_up', { matchId: match._id });

    // Delivery OTP goes to receiver (sender should forward it)
    res.json({ success: true, message: 'Pickup verified!', deliveryOTP });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Traveler verifies delivery OTP (item delivered)
// @route   PUT /api/matches/:id/deliver
// @access  Private (traveler only)
const verifyDeliveryOTP = async (req, res) => {
  try {
    const { otp, photoUrl } = req.body;
    const match = await Match.findById(req.params.id);

    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.traveler.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (!['picked_up', 'in-transit'].includes(match.status)) {
      return res.status(400).json({ message: 'Item not yet picked up' });
    }
    if (match.deliveryProof.otp !== otp) {
      return res.status(400).json({ message: 'Incorrect delivery OTP' });
    }

    match.deliveryProof.otpVerified = true;
    match.deliveryProof.verifiedAt = new Date();
    if (photoUrl) match.deliveryProof.photo = photoUrl;
    match.status = 'delivered';
    addTimeline(match, 'delivered', 'Delivered successfully, awaiting sender confirmation');
    await match.save();

    // Notify sender to confirm receipt
    await notify(
      match.sender,
      'item_delivered',
      'Your package has been delivered!',
      'The traveler says your item is delivered. Please confirm receipt to release payment.',
      { relatedMatch: match._id, link: `/matches/${match._id}` }
    );

    req.io?.to(match.sender.toString()).emit('item_delivered', { matchId: match._id });

    res.json({ success: true, message: 'Delivery recorded! Waiting for sender to confirm.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sender confirms receipt → payment released to traveler
// @route   PUT /api/matches/:id/complete
// @access  Private (sender only)
const completeDelivery = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id).populate('deliveryRequest');

    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (match.status !== 'delivered') {
      return res.status(400).json({ message: 'Delivery not yet marked by traveler' });
    }

    // Calculate platform fee and traveler earning
    const feePercent = Number(process.env.PLATFORM_FEE_PERCENT) || 10;
    const platformFee = Math.round(match.agreedPrice * (feePercent / 100));
    const travelerEarning = match.agreedPrice - platformFee;

    // Update payment to released
    await Payment.findOneAndUpdate(
      { match: match._id },
      { status: 'released', releasedAt: new Date(), travelerEarning },
    );

    // Add to traveler wallet
    await User.findByIdAndUpdate(match.traveler, {
      $inc: { walletBalance: travelerEarning },
    });

    // Update statuses
    match.status = 'completed';
    addTimeline(match, 'completed', 'Delivery confirmed by sender. Payment released.');
    await match.save();

    await DeliveryRequest.findByIdAndUpdate(match.deliveryRequest._id, { status: 'delivered' });

    // Notify traveler
    await notify(
      match.traveler,
      'payment_released',
      `₹${travelerEarning} credited to your wallet!`,
      'Delivery confirmed. Your earnings have been added to your wallet.',
      { relatedMatch: match._id }
    );

    req.io?.to(match.traveler.toString()).emit('payment_released', {
      matchId: match._id,
      amount: travelerEarning,
    });

    res.json({ success: true, message: 'Delivery completed! Payment released to traveler.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get match details
// @route   GET /api/matches/:id
// @access  Private (sender or traveler)
const getMatchById = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('sender', 'name avatar phone')
      .populate('traveler', 'name avatar phone')
      .populate('deliveryRequest')
      .populate('trip');

    if (!match) return res.status(404).json({ message: 'Match not found' });

    const isParty =
      match.sender._id.toString() === req.user._id.toString() ||
      match.traveler._id.toString() === req.user._id.toString();

    if (!isParty) return res.status(403).json({ message: 'Not authorized' });

    res.json({ success: true, match });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my matches (all)
// @route   GET /api/matches/my
// @access  Private
const getMyMatches = async (req, res) => {
  try {
    const matches = await Match.find({
      $or: [{ sender: req.user._id }, { traveler: req.user._id }],
    })
      .populate('sender', 'name avatar')
      .populate('traveler', 'name avatar')
      .populate('deliveryRequest', 'itemName pickupCity dropCity weightKg')
      .populate('trip', 'fromCity toCity travelDate')
      .sort({ createdAt: -1 });

    res.json({ success: true, matches });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  acceptRequest, confirmMatch, verifyPickupOTP,
  verifyDeliveryOTP, completeDelivery, getMatchById, getMyMatches,
};