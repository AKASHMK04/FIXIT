const Review = require('../models/Review');
const Booking = require('../models/Booking');
const ProfessionalProfile = require('../models/ProfessionalProfile');

const recalculateProfessionalRating = async (professionalId) => {
  const stats = await Review.aggregate([
    { $match: { professionalId } },
    {
      $group: {
        _id: '$professionalId',
        avgRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await ProfessionalProfile.findByIdAndUpdate(professionalId, {
      averageRating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].totalReviews,
    });
  } else {
    await ProfessionalProfile.findByIdAndUpdate(professionalId, {
      averageRating: 0,
      totalReviews: 0,
    });
  }
};

// @desc    Create a review for a completed booking
// @route   POST /api/reviews
// @access  Private (Customer)
const createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID, rating, and comment are required.',
      });
    }

    const numRating = Number(rating);
    if (Number.isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5.',
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only review your own bookings.',
      });
    }

    if (booking.status !== 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Reviews can only be submitted after the service is completed.',
      });
    }

    const existingReview = await Review.findOne({ bookingId: booking._id });
    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a review for this booking.',
      });
    }

    const review = await Review.create({
      customerId: req.user._id,
      professionalId: booking.professionalId,
      bookingId: booking._id,
      rating: numRating,
      comment: comment.trim(),
    });

    await recalculateProfessionalRating(booking.professionalId);

    const populated = await Review.findById(review._id)
      .populate('customerId', 'name profileImage')
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name profileImage' },
      })
      .populate({
        path: 'bookingId',
        select: 'bookingCode bookingDate serviceId',
        populate: { path: 'serviceId', select: 'name' },
      });

    res.status(201).json({
      success: true,
      message: 'Thank you for your review!',
      review: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a professional
// @route   GET /api/reviews/professional/:professionalId
// @access  Public
const getProfessionalReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ professionalId: req.params.professionalId })
      .sort({ createdAt: -1 })
      .populate('customerId', 'name profileImage')
      .populate({
        path: 'bookingId',
        select: 'bookingCode serviceId',
        populate: { path: 'serviceId', select: 'name' },
      });

    res.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's reviews (customer written or professional received)
// @route   GET /api/reviews/my-reviews
// @access  Private
const getMyReviews = async (req, res, next) => {
  try {
    if (req.user.role === 'customer') {
      const reviews = await Review.find({ customerId: req.user._id })
        .sort({ createdAt: -1 })
        .populate({
          path: 'professionalId',
          populate: { path: 'userId', select: 'name profileImage' },
        })
        .populate({
          path: 'bookingId',
          select: 'bookingCode bookingDate serviceId',
          populate: { path: 'serviceId', select: 'name category' },
        });

      return res.json({ success: true, count: reviews.length, reviews });
    }

    if (req.user.role === 'professional') {
      const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
      if (!profile) {
        return res.status(404).json({ success: false, message: 'Professional profile not found.' });
      }
      const reviews = await Review.find({ professionalId: profile._id })
        .sort({ createdAt: -1 })
        .populate('customerId', 'name profileImage')
        .populate({
          path: 'bookingId',
          select: 'bookingCode bookingDate serviceId',
          populate: { path: 'serviceId', select: 'name category' },
        });

      return res.json({ success: true, count: reviews.length, reviews });
    }

    res.status(403).json({ success: false, message: 'Role not supported.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getProfessionalReviews,
  getMyReviews,
  recalculateProfessionalRating,
};
