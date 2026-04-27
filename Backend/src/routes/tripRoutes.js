import express from "express";
import { createTrip, getTrips, getTripById, getMyTrips, updateTrip, cancelTrip } from "../controllers/Tripcontroller.js";
import { protect } from "../middleware/Authmiddleware.js";

const tripRouter = express.Router();

tripRouter.route('/')
  .post(protect, createTrip)
  .get(protect, getTrips);

tripRouter.get('/my', protect, getMyTrips);

tripRouter.route('/:id')
  .get(protect, getTripById)
  .put(protect, updateTrip)
  .delete(protect, cancelTrip);

export default tripRouter;
