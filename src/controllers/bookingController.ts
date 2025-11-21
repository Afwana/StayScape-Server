import { Request, Response } from "express";
import Booking from "../models/Booking";
import { CreateBookingRequest } from "../types/booking";

export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookingData: CreateBookingRequest = req.body;

    // Convert string dates to Date objects
    const booking = new Booking({
      ...bookingData,
      bookingDetails: {
        ...bookingData.bookingDetails,
        checkIn: new Date(bookingData.bookingDetails.checkIn),
        checkOut: new Date(bookingData.bookingDetails.checkOut),
      },
    });

    const savedBooking = await booking.save();

    res.status(201).json({
      success: true,
      data: savedBooking,
      message: "Booking created successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to create booking",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookings = await Booking.find()
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getBookingById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      res.status(404).json({
        success: false,
        error: "Booking not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch booking",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const updateBookingStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ["confirmed", "pending", "cancelled"];

    if (!validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        error: "Invalid status",
      });
      return;
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      res.status(404).json({
        success: false,
        error: "Booking not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: booking,
      message: "Booking status updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to update booking status",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const cancelBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { cancellationReason } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    if (booking.status === "cancelled") {
      res.status(400).json({
        success: false,
        error: "Booking is already cancelled",
      });
      return;
    }

    const checkInDate = new Date(booking.bookingDetails.checkIn);
    const today = new Date();

    if (checkInDate <= today) {
      res.status(400).json({
        success: false,
        error: "Cannot cancel booking after check-in date",
      });
      return;
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      {
        status: "cancelled",
        ...(cancellationReason && { cancellationReason }),
      },
      { new: true, runValidators: true }
    );

    const response = updatedBooking!;

    res.status(200).json({
      success: true,
      data: response,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to cancel booking",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const deleteBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);

    if (!booking) {
      res.status(404).json({
        success: false,
        error: "Booking not found",
      });
      return;
    }
    const checkInDate = new Date(booking.bookingDetails.checkIn);
    const today = new Date();
    const daysUntilCheckIn = Math.ceil(
      (checkInDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (booking.status === "confirmed" && daysUntilCheckIn <= 2) {
      res.status(400).json({
        success: false,
        error:
          "Cannot delete confirmed booking within 2 days of check-in. Please cancel instead.",
      });
      return;
    }

    await Booking.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Booking deleted successfully",
      data: {
        id: booking._id,
        guestName: `${booking.user.firstName} ${booking.user.lastName}`,
        status: booking.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to delete booking",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
