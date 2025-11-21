import mongoose, { Schema } from "mongoose";
import { IBookingDocument } from "../types/booking";

const BookingSchema: Schema = new Schema(
  {
    user: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
    },
    bookingDetails: {
      checkIn: { type: Date, required: true },
      checkOut: { type: Date, required: true },
      adults: { type: Number, required: true, min: 1, max: 20 },
      children: { type: Number, required: true, min: 0, max: 15 },
      roomType: {
        type: String,
        required: true,
        enum: ["standard", "deluxe", "suite", "executive"],
      },
      specialRequests: { type: String, trim: true, maxlength: 500 },
    },
    status: {
      type: String,
      enum: ["confirmed", "pending", "cancelled"],
      default: "pending",
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
BookingSchema.index({ "user.email": 1 });
BookingSchema.index({ "bookingDetails.checkIn": 1 });
BookingSchema.index({ "bookingDetails.checkOut": 1 });
BookingSchema.pre("save", function (next) {
  if (
    this.isModified("status") &&
    this.status === "cancelled" &&
    !this.cancelledAt
  ) {
    this.cancelledAt = new Date();
  }
  next();
});

export default mongoose.model<IBookingDocument>("Booking", BookingSchema);
