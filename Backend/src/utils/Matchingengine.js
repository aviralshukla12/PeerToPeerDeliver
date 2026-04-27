import { Trip, DeliveryRequest } from '../model/Allmodels.js';

class MatchingEngine {
  async findTripsForRequest(deliveryRequest) {
    try {
      const activeTrips = await Trip.find({
        status: 'active',
        source: new RegExp(deliveryRequest.pickupCity, 'i'),
        destination: new RegExp(deliveryRequest.dropCity, 'i'),
        travelDate: { $lte: deliveryRequest.deliveryBy },
        availableCapacityKg: { $gte: deliveryRequest.weightKg }
      }).populate('traveler', 'name ratingAsTraveler');

      return activeTrips;
    } catch (error) {
      console.error("Matching Error: ", error);
      return [];
    }
  }
}

export default new MatchingEngine();
