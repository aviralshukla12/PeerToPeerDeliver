import express from "express";
import { protect } from "../middleware/Authmiddleware.js";
import { User } from "../model/Allmodels.js";
import { uploadAvatar } from "../middleware/Uploadmiddleware.js";

const userRouter = express.Router();

// Update own profile — MUST be before /:id to avoid collision
userRouter.put('/profile', protect, async (req, res) => {
  try {
    const { name, city, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, city, phone },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upload avatar — MUST be before /:id
userRouter.put('/avatar', protect, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: req.file ? req.file.path : '' },
      { new: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user public profile by ID
userRouter.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name avatar city ratingAsSender ratingAsTraveler isVerified createdAt'
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default userRouter;
