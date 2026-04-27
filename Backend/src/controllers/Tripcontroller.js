import { Trip } from '../model/Allmodels.js';

export const createTrip = async (req, res) => {
  try {
    const { source, destination, travelDate, modeOfTransport, pnrOrTicket, capacityKg, acceptableCategories, routeStops, basePricePerKg } = req.body;
    const trip = await Trip.create({
      traveler: req.user._id, source, destination, travelDate: new Date(travelDate), modeOfTransport, pnrOrTicket, capacityKg, availableCapacityKg: capacityKg, acceptableCategories, routeStops, basePricePerKg
    });
    res.status(201).json({ success: true, trip });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ status: 'active' }).populate('traveler', 'name avatar ratingAsTraveler').sort({ travelDate: 1 });
    res.json({ success: true, trips });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ traveler: req.user._id }).sort({ travelDate: -1 });
    res.json({ success: true, trips });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id).populate('traveler', 'name avatar ratingAsTraveler isVerified');
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.json({ success: true, trip });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip || trip.traveler.toString() !== req.user._id.toString()) return res.status(404).json({ message: 'Trip not found or unauthorized' });
    
    ['travelDate', 'availableCapacityKg', 'basePricePerKg'].forEach((field) => {
      if (req.body[field] !== undefined) trip[field] = req.body[field];
    });
    await trip.save();
    res.json({ success: true, trip });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const cancelTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip || trip.traveler.toString() !== req.user._id.toString()) return res.status(404).json({ message: 'Trip not found or unauthorized' });
    trip.status = 'cancelled';
    await trip.save();
    res.json({ success: true, message: 'Trip cancelled' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
