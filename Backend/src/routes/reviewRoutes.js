import express from "express";
import { protect } from "../middleware/Authmiddleware.js";
import { Review, Match } from "../model/Allmodels.js";

const revRouter = express.Router();

// Submit a review
revRouter.post('/', protect, async (req, res) => {
  try {
    const { matchId, rating, comment, breakdown } = req.body;
    const match = await Match.findById(matchId);

    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed deliveries' });
    }

    const isSender = match.sender.toString() === req.user._id.toString();
    const isTraveler = match.traveler.toString() === req.user._id.toString();

    if (!isSender && !isTraveler) {
      return res.status(403).json({ message: 'Not part of this delivery' });
    }

    const reviewee = isSender ? match.traveler : match.sender;
    const revieweeRole = isSender ? 'traveler' : 'sender';

    const review = await Review.create({
      match: matchId,
      reviewer: req.user._id,
      reviewee,
      revieweeRole,
      rating,
      comment,
      breakdown,
    });

    res.status(201).json({ success: true, review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already reviewed this delivery' });
    }
    res.status(500).json({ message: error.message });
  }
});

// Get reviews for a user
revRouter.get('/user/:userId', protect, async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default revRouter;
