import { DeliveryRequest, Notification } from "../model/Allmodels.js";
import matchingEngine from "../utils/Matchingengine.js";

export const createRequest = async (req, res) => {
  try {
    const { pickupCity, dropCity, pickupAddress, dropAddress, receiverName, receiverPhone, deliveryBy, itemName, category, weightKg, size, isFragile, instructions, offeredPrice, isNegotiable, contactMethod, handoverTimeSlot } = req.body;
    const itemPhotos = req.files ? req.files.map((f) => f.path) : [];

    const request = await DeliveryRequest.create({
      sender: req.user._id, pickupCity, dropCity, pickupAddress, dropAddress, receiverName, receiverPhone, deliveryBy: new Date(deliveryBy), itemName, category, weightKg, size, isFragile: isFragile === 'true' || isFragile === true, itemPhotos, instructions, offeredPrice, isNegotiable, contactMethod, handoverTimeSlot,
    });

    const matchingTrips = await matchingEngine.findTripsForRequest(request);
    for (const trip of matchingTrips) {
      await Notification.create({ recipient: trip.traveler, type: 'new_request_on_route', title: 'New delivery on your route!', message: `Someone needs to send "${itemName}" from ${pickupCity} to ${dropCity}. Earn ₹${offeredPrice}`, relatedRequest: request._id, relatedTrip: trip._id, link: `/requests/${request._id}` });
      req.io?.to(trip.traveler.toString()).emit('new_notification', { type: 'new_request_on_route', message: `New delivery request on your route! ₹${offeredPrice}` });
    }
    res.status(201).json({ success: true, request, matchingTripsCount: matchingTrips.length });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getRequests = async (req, res) => {
  try {
    const { pickupCity, dropCity, category, maxWeight, page = 1, limit = 10 } = req.query;
    const filter = { status: 'pending' };
    if (pickupCity) filter.pickupCity = new RegExp(pickupCity, 'i');
    if (dropCity) filter.dropCity = new RegExp(dropCity, 'i');
    if (category) filter.category = category;
    if (maxWeight) filter.weightKg = { $lte: Number(maxWeight) };

    const requests = await DeliveryRequest.find(filter).populate('sender', 'name avatar ratingAsSender isVerified').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await DeliveryRequest.countDocuments(filter);
    res.json({ success: true, requests, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getRequestById = async (req, res) => {
  try {
    const request = await DeliveryRequest.findById(req.params.id).populate('sender', 'name avatar phone ratingAsSender isVerified city').populate('matchedTraveler', 'name avatar ratingAsTraveler').populate('matchedTrip');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json({ success: true, request });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getMyRequests = async (req, res) => {
  try {
    const requests = await DeliveryRequest.find({ sender: req.user._id }).populate('matchedTraveler', 'name avatar phone ratingAsTraveler').sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const updateRequest = async (req, res) => {
  try {
    const request = await DeliveryRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.sender.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
    if (request.status !== 'pending') return res.status(400).json({ message: 'Cannot edit a matched or active request' });

    ['deliveryBy', 'offeredPrice', 'isNegotiable', 'instructions', 'contactMethod', 'handoverTimeSlot'].forEach((field) => {
      if (req.body[field] !== undefined) request[field] = req.body[field];
    });
    await request.save();
    res.json({ success: true, request });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const cancelRequest = async (req, res) => {
  try {
    const request = await DeliveryRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.sender.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
    if (['in-transit', 'delivered'].includes(request.status)) return res.status(400).json({ message: 'Cannot cancel an in-transit delivery' });

    request.status = 'cancelled';
    await request.save();
    res.json({ success: true, message: 'Request cancelled' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
