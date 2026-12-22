const mongoose = require('mongoose');
const { SERVICE_CATEGORIES, WORKING_DAYS } = require('../constants/categories');

const professionalProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    category: {
      type: String,
      required: [true, 'Primary service category is required'],
      enum: SERVICE_CATEGORIES,
    },
    skills: {
      type: [String],
      default: [],
    },
    experience: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Experience cannot be negative'],
      max: [70, 'Please enter valid years of experience'],
      default: 0,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1500, 'Bio cannot exceed 1500 characters'],
      default: '',
    },
    city: {
      type: String,
      required: [true, 'City / service location is required'],
      trim: true,
    },
    serviceAreas: {
      type: [String],
      default: [],
    },
    certifications: {
      type: [String],
      default: [],
    },
    identityDocument: {
      type: String,
      default: '',
    },
    portfolioImages: {
      type: [String],
      default: [],
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    verificationNotes: {
      type: String,
      default: '',
    },
    availability: {
      days: {
        type: [String],
        enum: WORKING_DAYS,
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      },
      startTime: {
        type: String,
        default: '09:00',
      },
      endTime: {
        type: String,
        default: '18:00',
      },
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

professionalProfileSchema.index({ category: 1, verificationStatus: 1, isAvailable: 1 });
professionalProfileSchema.index({ city: 1, verificationStatus: 1 });
professionalProfileSchema.index({ averageRating: -1 });

module.exports = mongoose.model('ProfessionalProfile', professionalProfileSchema);
