import Razorpay from "razorpay";
import { Payment, Match } from "../model/Allmodels.js";

export const createOrderService = async (user, body) => {
  const { matchId } = body;

  const match = await Match.findById(matchId);
  if (!match) throw new Error("Match not found");

  if (match.sender.toString() !== user._id.toString()) {
    throw new Error("Unauthorized");
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret',
  });

  const order = await razorpay.orders.create({
    amount: match.agreedPrice * 100,
    currency: "INR",
  });

  await Payment.create({
    match: matchId,
    sender: user._id,
    traveler: match.traveler,
    amount: match.agreedPrice,
    status: "pending",
    gatewayOrderId: order.id,
  });

  return { success: true, order };
};
