import express from "express";
import { register, login, refreshToken, logout, getMe } from "../controllers/Authcontroller.js";
import { protect } from "../middleware/Authmiddleware.js";

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;
