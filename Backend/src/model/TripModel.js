import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  traveler: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  travelDate: { type: Date, required: true },
  modeOfTransport: { type: String, enum: ['flight', 'train', 'bus', 'car', 'bike'], required: true },
  pnrOrTicket: { type: String }, // For verification
  isVerified: { type: Boolean, default: false },
  capacityKg: { type: Number, required: true },
  availableCapacityKg: { type: Number, required: true },
  acceptableCategories: [{ type: String }],
  routeStops: [{ type: String }],
  basePricePerKg: { type: Number },
  status: { type: String, enum: ['active', 'in-progress', 'completed', 'cancelled'], default: 'active' }
}, { timestamps: true });

const Trip = mongoose.model('Trip', tripSchema);
export default Trip;
