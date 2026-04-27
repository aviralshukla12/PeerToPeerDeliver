import express from "express";
import { protect } from "../middleware/Authmiddleware.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import { Payment, Match } from "../model/Allmodels.js";

const payRouter = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret',
});

// Create Razorpay order (escrow initiation)
payRouter.post('/create-order', protect, async (req, res) => {
  try {
    const { matchId } = req.body;
    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const order = await razorpay.orders.create({
      amount: match.agreedPrice * 100, // paise
      currency: 'INR',
      receipt: `receipt_${matchId}`,
    });

    await Payment.create({
      match: matchId,
      sender: req.user._id,
      traveler: match.traveler,
      amount: match.agreedPrice,
      method: 'razorpay',
      status: 'pending',
      gatewayOrderId: order.id,
    });

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify payment and move to escrow
payRouter.post('/verify', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, matchId } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'dummy_secret')
      .update(body)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    await Payment.findOneAndUpdate(
      { match: matchId },
      {
        status: 'in_escrow',
        paidAt: new Date(),
        gatewayPaymentId: razorpay_payment_id,
        gatewaySignature: razorpay_signature,
      }
    );

    res.json({ success: true, message: 'Payment verified and held in escrow' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default payRouter;
