import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  deleteBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
} from "../controllers/bookingController";
import { validateBooking, sanitizeBookingData } from "../middleware/validation";

const router = Router();

router.post("/bookings", sanitizeBookingData, validateBooking, createBooking);
router.get("/bookings", getAllBookings);
router.get("/bookings/:id", getBookingById);
router.delete("/bookings/:id", deleteBooking);
router.patch("/bookings/:id/status", updateBookingStatus);
router.patch("/bookings/:id/cancel", cancelBooking);

export default router;
