const User = require('../models/User');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const SavedProfessional = require('../models/SavedProfessional');
const Review = require('../models/Review');
const { sanitizeUser } = require('./authController');

// @desc    Get customer profile
// @route   GET /api/customers/profile
// @access  Private (Customer)
const getCustomerProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer profile
// @route   PUT /api/customers/profile
// @access  Private (Customer)
const updateCustomerProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const { name, phone, addresses, currentPassword, newPassword } = req.body;

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();

    if (addresses !== undefined) {
      let parsedAddresses = addresses;
      if (typeof addresses === 'string') {
        try {
          parsedAddresses = JSON.parse(addresses);
        } catch {
          return res.status(400).json({ success: false, message: 'Invalid addresses format.' });
        }
      }
      if (Array.isArray(parsedAddresses)) {
        user.addresses = parsedAddresses;
      }
    }

    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is required to set a new password.',
        });
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      user.password = newPassword;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer dashboard overview
// @route   GET /api/customers/overview
// @access  Private (Customer)
const getCustomerOverview = async (req, res, next) => {
  try {
    const customerId = req.user._id;

    const [allBookings, recommendedPros, popularServices] = await Promise.all([
      Booking.find({ customerId })
        .select('+completionOtp')
        .sort({ createdAt: -1 })
        .populate({
          path: 'professionalId',
          populate: { path: 'userId', select: 'name profileImage phone' },
        })
        .populate('serviceId', 'name category price duration'),
      ProfessionalProfile.find({ verificationStatus: 'Approved', isAvailable: true })
        .sort({ averageRating: -1, totalReviews: -1 })
        .limit(4)
        .populate('userId', 'name profileImage'),
      Service.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(12)
        .populate({
          path: 'professionalId',
          match: { verificationStatus: 'Approved', isAvailable: true },
          populate: { path: 'userId', select: 'name profileImage' },
        }),
    ]);

    const stats = {
      totalBookings: allBookings.length,
      pendingBookings: allBookings.filter((b) => b.status === 'Pending').length,
      activeBookings: allBookings.filter((b) => ['Accepted', 'In Progress'].includes(b.status)).length,
      completedBookings: allBookings.filter((b) => b.status === 'Completed').length,
    };

    const filteredServices = popularServices.filter((s) => s.professionalId !== null).slice(0, 6);

    // Attach starting price to recommended pros
    const proIds = recommendedPros.map((p) => p._id);
    const proServices = await Service.find({ professionalId: { $in: proIds }, isActive: true });
    const priceMap = {};
    for (const s of proServices) {
      const pid = s.professionalId.toString();
      if (priceMap[pid] === undefined || s.price < priceMap[pid]) {
        priceMap[pid] = s.price;
      }
    }

    const recommendedProfessionals = recommendedPros.map((p) => ({
      ...p.toObject(),
      startingPrice: priceMap[p._id.toString()] ?? null,
    }));

    res.json({
      success: true,
      stats,
      recentBookings: allBookings.slice(0, 5),
      recommendedProfessionals,
      popularServices: filteredServices,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer bookings
// @route   GET /api/customers/bookings
// @access  Private (Customer)
const getCustomerBookings = async (req, res, next) => {
  try {
    const query = { customerId: req.user._id };
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }

    const bookings = await Booking.find(query)
      .select('+completionOtp')
      .sort({ createdAt: -1 })
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name phone profileImage' },
      })
      .populate('serviceId', 'name category price duration');

    const reviews = await Review.find({ customerId: req.user._id }).select('bookingId');
    const reviewedBookingIds = new Set(reviews.map((r) => r.bookingId.toString()));

    const enriched = bookings.map((b) => ({
      ...b.toObject(),
      hasReview: reviewedBookingIds.has(b._id.toString()),
    }));

    res.json({
      success: true,
      count: enriched.length,
      bookings: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer's saved professionals
// @route   GET /api/customers/saved-professionals
// @access  Private (Customer)
const getSavedProfessionals = async (req, res, next) => {
  try {
    const saved = await SavedProfessional.find({ customerId: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name phone profileImage' },
      });

    const validSaved = saved.filter((item) => item.professionalId);
    const proIds = validSaved.map((item) => item.professionalId._id);
    const services = await Service.find({ professionalId: { $in: proIds }, isActive: true });
    const priceMap = {};
    for (const s of services) {
      const pid = s.professionalId.toString();
      if (priceMap[pid] === undefined || s.price < priceMap[pid]) {
        priceMap[pid] = s.price;
      }
    }

    const professionals = validSaved.map((item) => ({
      savedId: item._id,
      savedAt: item.createdAt,
      ...item.professionalId.toObject(),
      startingPrice: priceMap[item.professionalId._id.toString()] ?? null,
    }));

    res.json({
      success: true,
      count: professionals.length,
      professionals,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save a professional
// @route   POST /api/customers/saved-professionals/:professionalId
// @access  Private (Customer)
const saveProfessional = async (req, res, next) => {
  try {
    const { professionalId } = req.params;
    const professional = await ProfessionalProfile.findById(professionalId);
    if (!professional) {
      return res.status(404).json({ success: false, message: 'Professional not found.' });
    }

    await SavedProfessional.findOneAndUpdate(
      { customerId: req.user._id, professionalId },
      { customerId: req.user._id, professionalId },
      { upsert: true, new: true }
    );

    res.status(201).json({
      success: true,
      message: 'Professional saved to your favourites.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove saved professional
// @route   DELETE /api/customers/saved-professionals/:professionalId
// @access  Private (Customer)
const removeSavedProfessional = async (req, res, next) => {
  try {
    const { professionalId } = req.params;
    await SavedProfessional.findOneAndDelete({
      customerId: req.user._id,
      professionalId,
    });

    res.json({
      success: true,
      message: 'Professional removed from favourites.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerOverview,
  getCustomerBookings,
  getSavedProfessionals,
  saveProfessional,
  removeSavedProfessional,
};
