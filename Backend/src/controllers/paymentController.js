// controllers/paymentController.js

import { createOrderService } from "../services/paymentService.js";

export const createOrder = async (req, res) => {
    try {
        const result = await createOrderService(req.user, req.body);
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};