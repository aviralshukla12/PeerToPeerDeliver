import express from "express";
import { createRequest, getRequests, getRequestById, getMyRequests, updateRequest, cancelRequest } from "../controllers/Deliverycontroller.js";
import { protect } from "../middleware/Authmiddleware.js";
import { uploadItemPhoto } from "../middleware/Uploadmiddleware.js";

const delRouter = express.Router();

delRouter.post('/', protect, uploadItemPhoto.array('itemPhotos', 3), createRequest);
delRouter.get('/', getRequests);

delRouter.get('/my', protect, getMyRequests);

delRouter.route('/:id')
  .get(protect, getRequestById)
  .put(protect, updateRequest)
  .delete(protect, cancelRequest);

export default delRouter;
