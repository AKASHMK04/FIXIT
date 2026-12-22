const mongoose = require('mongoose');
const { SERVICE_CATEGORIES } = require('../constants/categories');

const serviceSchema = new mongoose.Schema(
  {
    professionalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProfessionalProfile',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [3, 'Service name must be at least 3 characters'],
      maxlength: [120, 'Service name cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Service category is required'],
      enum: SERVICE_CATEGORIES,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Estimated service price is required'],
      min: [50, 'Price must be at least ₹50'],
    },
    duration: {
      type: String,
      required: [true, 'Estimated duration is required'],
      trim: true,
      default: '60 mins',
    },
    image: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Service', serviceSchema);
