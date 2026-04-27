import mongoose from 'mongoose';

const deliveryRequestSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pickupCity: { type: String, required: true },
  dropCity: { type: String, required: true },
  pickupAddress: { type: String, required: true },
  dropAddress: { type: String, required: true },
  receiverName: { type: String, required: true },
  receiverPhone: { type: String, required: true },
  deliveryBy: { type: Date, required: true },
  itemName: { type: String, required: true },
  category: { type: String, required: true },
  weightKg: { type: Number, required: true },
  size: { type: String, enum: ['small', 'medium', 'large'], required: true },
  isFragile: { type: Boolean, default: false },
  itemPhotos: [{ type: String }],
  instructions: { type: String },
  offeredPrice: { type: Number, required: true },
  isNegotiable: { type: Boolean, default: false },
  contactMethod: { type: String, enum: ['in-app', 'phone', 'whatsapp'], default: 'in-app' },
  handoverTimeSlot: { type: String },
  status: { type: String, enum: ['pending', 'matched', 'in-transit', 'delivered', 'cancelled'], default: 'pending' },
  matchedTraveler: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  matchedTrip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' }
}, { timestamps: true });

const DeliveryRequest = mongoose.model('DeliveryRequest', deliveryRequestSchema);
export default DeliveryRequest;
