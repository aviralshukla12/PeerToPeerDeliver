import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['new_request_on_route', 'match_proposed', 'match_accepted', 'payment_received', 'item_delivered', 'general'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  relatedRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryRequest' },
  relatedTrip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  link: { type: String },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
