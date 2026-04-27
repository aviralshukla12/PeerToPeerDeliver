import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema({
  deliveryRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryRequest', required: true },
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  traveler: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  agreedPrice: { type: Number, required: true },
  status: { type: String, enum: ['proposed', 'accepted', 'rejected', 'completed', 'cancelled'], default: 'proposed' },
  proposedBy: { type: String, enum: ['sender', 'traveler'], required: true },
  messages: [{
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String },
    timestamp: { type: Date, default: Date.now }
  }],
  handoverOTP: { type: String },
  deliveryOTP: { type: String }
}, { timestamps: true });

const Match = mongoose.model('Match', matchSchema);
export default Match;
