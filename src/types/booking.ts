import { Types, Document } from "mongoose";

export interface IBooking {
  _id?: Types.ObjectId | string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
  };
  bookingDetails: {
    checkIn: Date;
    checkOut: Date;
    adults: number;
    children: number;
    roomType: "standard" | "delux" | "suite";
    specialRequests?: string;
  };
  status: "confirmed" | "pending" | "cancelled" | "completed";
}

export interface IBookingDocument extends IBooking, Document {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookingRequest {
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
  };
  bookingDetails: {
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
    roomType: "standard" | "deluxe" | "suite" | "executive";
    specialRequests?: string;
  };
}

export interface BookingResponse {
  _id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
  };
  bookingDetails: {
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
    roomType: "standard" | "deluxe" | "suite" | "executive";
    specialRequests?: string;
  };
  status: "confirmed" | "pending" | "cancelled" | "completed";
  createdAt: string;
  updatedAt: string;
}
