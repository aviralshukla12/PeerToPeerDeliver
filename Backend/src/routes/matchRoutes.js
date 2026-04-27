import express from "express";
import { acceptRequest, confirmMatch, verifyPickupOTP, verifyDeliveryOTP, completeDelivery, getMatchById, getMyMatches } from "../controllers/Matchcontroller.js";
import { protect } from "../middleware/Authmiddleware.js";

const matchRouter = express.Router();

matchRouter.post('/', protect, acceptRequest);
matchRouter.get('/my', protect, getMyMatches);
matchRouter.get('/:id', protect, getMatchById);
matchRouter.put('/:id/confirm', protect, confirmMatch);
matchRouter.put('/:id/pickup', protect, verifyPickupOTP);
matchRouter.put('/:id/deliver', protect, verifyDeliveryOTP);
matchRouter.put('/:id/complete', protect, completeDelivery);

export default matchRouter;
