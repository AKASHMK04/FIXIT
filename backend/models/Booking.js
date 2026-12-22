const mongoose = require('mongoose');
const crypto = require('crypto');
const { BOOKING_STATUSES } = require('../constants/categories');

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    professionalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProfessionalProfile',
      required: true,
      index: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    bookingDate: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Preferred time slot is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Service address is required'],
      trim: true,
      maxlength: [400, 'Address cannot exceed 400 characters'],
    },
    problemDescription: {
      type: String,
      required: [true, 'Problem description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    attachments: {
      type: [String],
      default: [],
    },
    estimatedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    completionOtp: {
      type: String,
      required: true,
      select: false,
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
      index: true,
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ professionalId: 1, bookingDate: 1, timeSlot: 1 });
bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ professionalId: 1, createdAt: -1 });

bookingSchema.pre('validate', function (next) {
  if (!this.bookingCode) {
    const rand = Math.floor(10000 + Math.random() * 90000);
    const suffix = Date.now().toString().slice(-3);
    this.bookingCode = `FX-${rand}${suffix}`;
  }
  if (!this.completionOtp) {
    this.completionOtp = String(crypto.randomInt(100000, 1000000));
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
