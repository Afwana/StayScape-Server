import { Request, Response, NextFunction } from "express";
import { CreateBookingRequest } from "../types/booking";

export const validateBooking = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const booking: CreateBookingRequest = req.body;

  // Validate required fields
  if (!booking.user?.firstName?.trim()) {
    res.status(400).json({ error: "First name is required" });
    return;
  }

  if (!booking.user?.lastName?.trim()) {
    res.status(400).json({ error: "Last name is required" });
    return;
  }

  if (!booking.user?.email?.trim()) {
    res.status(400).json({ error: "Email is required" });
    return;
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(booking.user.email)) {
    res.status(400).json({ error: "Invalid email format" });
    return;
  }

  if (!booking.user?.phone?.trim()) {
    res.status(400).json({ error: "Phone number is required" });
    return;
  }

  if (!booking.user?.address?.trim()) {
    res.status(400).json({ error: "Address is required" });
    return;
  }

  // Validate booking dates
  const checkIn = new Date(booking.bookingDetails.checkIn);
  const checkOut = new Date(booking.bookingDetails.checkOut);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
    res.status(400).json({ error: "Invalid date format" });
    return;
  }

  if (checkIn < today) {
    res.status(400).json({ error: "Check-in date cannot be in the past" });
    return;
  }

  if (checkOut <= checkIn) {
    res
      .status(400)
      .json({ error: "Check-out date must be after check-in date" });
    return;
  }

  // Validate guest numbers
  if (booking.bookingDetails.adults < 1 || booking.bookingDetails.adults > 20) {
    res
      .status(400)
      .json({ error: "Number of adults must be between 1 and 20" });
    return;
  }

  if (
    booking.bookingDetails.children < 0 ||
    booking.bookingDetails.children > 15
  ) {
    res
      .status(400)
      .json({ error: "Number of children must be between 0 and 15" });
    return;
  }

  // Validate room type
  const validRoomTypes = ["standard", "deluxe", "suite", "executive"];
  if (!validRoomTypes.includes(booking.bookingDetails.roomType)) {
    res.status(400).json({ error: "Invalid room type" });
    return;
  }

  next();
};

export const sanitizeBookingData = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.body.user) {
    req.body.user.firstName = req.body.user.firstName?.trim();
    req.body.user.lastName = req.body.user.lastName?.trim();
    req.body.user.email = req.body.user.email?.trim().toLowerCase();
    req.body.user.phone = req.body.user.phone?.trim();
    req.body.user.address = req.body.user.address?.trim();
  }

  if (req.body.bookingDetails?.specialRequests) {
    req.body.bookingDetails.specialRequests =
      req.body.bookingDetails.specialRequests.trim();
  }

  next();
};
