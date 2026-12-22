const Booking = require('../models/Booking');
const Service = require('../models/Service');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const Review = require('../models/Review');
const { PERMITTED_STATUS_TRANSITIONS, WORKING_DAYS } = require('../constants/categories');

const parseTimeToMinutes = (timeStr) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr || '').trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

// @desc    Create a new booking (Customer)
// @route   POST /api/bookings
// @access  Private (Customer)
const createBooking = async (req, res, next) => {
  try {
    const { serviceId, bookingDate, timeSlot, address, problemDescription } = req.body;

    if (!serviceId || !bookingDate || !timeSlot || !address || !problemDescription) {
      return res.status(400).json({
        success: false,
        message: 'Service, appointment date, time slot, address, and problem description are required.',
      });
    }

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Selected service is unavailable or no longer active.',
      });
    }

    const professional = await ProfessionalProfile.findById(service.professionalId);
    if (!professional) {
      return res.status(404).json({
        success: false,
        message: 'Professional profile not found.',
      });
    }

    if (professional.verificationStatus !== 'Approved') {
      return res.status(403).json({
        success: false,
        message: 'Only approved professionals can receive bookings.',
      });
    }

    if (!professional.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This professional is currently unavailable for new bookings.',
      });
    }

    if (professional.userId.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Customers cannot book their own services.',
      });
    }

    // Normalize date to UTC midnight based on YYYY-MM-DD input
    const dateStr = String(bookingDate).split('T')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment date format. Expected YYYY-MM-DD.',
      });
    }

    const normalizedDate = new Date(`${dateStr}T00:00:00.000Z`);
    const todayStr = new Date().toISOString().split('T')[0];
    if (dateStr < todayStr) {
      return res.status(400).json({
        success: false,
        message: 'Appointment date cannot be in the past.',
      });
    }

    // Validate day of week against professional's available days
    const dayIndex = normalizedDate.getUTCDay(); // 0=Sunday
    const dayMap = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayMap[dayIndex];
    if (
      Array.isArray(professional.availability?.days) &&
      professional.availability.days.length > 0 &&
      !professional.availability.days.includes(dayName)
    ) {
      return res.status(400).json({
        success: false,
        message: `This professional is not available on ${dayName}s.`,
      });
    }

    // Validate slot start time falls within working hours if formatted as "HH:MM - HH:MM" or "HH:MM"
    const slotStartStr = String(timeSlot).split('-')[0].trim();
    const slotStartMins = parseTimeToMinutes(slotStartStr);
    const workStartMins = parseTimeToMinutes(professional.availability?.startTime || '09:00');
    const workEndMins = parseTimeToMinutes(professional.availability?.endTime || '18:00');

    if (slotStartMins === null) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid time slot.',
      });
    }

    if (
      workStartMins !== null &&
      workEndMins !== null &&
      (slotStartMins < workStartMins || slotStartMins >= workEndMins)
    ) {
      return res.status(400).json({
        success: false,
        message: `Selected time slot is outside working hours (${professional.availability.startTime} - ${professional.availability.endTime}).`,
      });
    }

    // Prevent booking conflicts for same professional, date, and timeSlot
    const existingConflict = await Booking.findOne({
      professionalId: professional._id,
      bookingDate: normalizedDate,
      timeSlot: timeSlot.trim(),
      status: { $in: ['Pending', 'Accepted', 'In Progress'] },
    });

    if (existingConflict) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for this professional. Please pick another slot.',
      });
    }

    const attachments = req.files?.length
      ? req.files.map((f) => `/uploads/${f.filename}`)
      : req.file
      ? [`/uploads/${req.file.filename}`]
      : [];

    const booking = await Booking.create({
      customerId: req.user._id,
      professionalId: professional._id,
      serviceId: service._id,
      bookingDate: normalizedDate,
      timeSlot: timeSlot.trim(),
      address: address.trim(),
      problemDescription: problemDescription.trim(),
      attachments,
      estimatedPrice: service.price,
      status: 'Pending',
    });

    const populated = await Booking.findById(booking._id)
      .select('+completionOtp')
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name phone profileImage' },
      })
      .populate('serviceId', 'name category price duration');

    res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully.',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's bookings (Customer or Professional)
// @route   GET /api/bookings/my-bookings
// @access  Private
const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = {};

    if (req.user.role === 'customer') {
      query.customerId = req.user._id;
    } else if (req.user.role === 'professional') {
      const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
      if (!profile) {
        return res.status(404).json({ success: false, message: 'Professional profile not found.' });
      }
      query.professionalId = profile._id;
    } else {
      return res.status(403).json({ success: false, message: 'Role not supported for this endpoint.' });
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    let bookingQuery = Booking.find(query).sort({ createdAt: -1 });
    if (req.user.role === 'customer') {
      bookingQuery = bookingQuery.select('+completionOtp');
    }

    const bookings = await bookingQuery
      .populate('customerId', 'name email phone profileImage')
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name phone profileImage' },
      })
      .populate('serviceId', 'name category price duration');

    let reviewedIds = new Set();
    if (req.user.role === 'customer') {
      const reviews = await Review.find({ customerId: req.user._id }).select('bookingId');
      reviewedIds = new Set(reviews.map((r) => r.bookingId.toString()));
    }

    const enriched = bookings.map((b) => ({
      ...b.toObject(),
      hasReview: reviewedIds.has(b._id.toString()),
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

// @desc    Get single booking by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .select('+completionOtp')
      .populate('customerId', 'name email phone profileImage')
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name phone profileImage' },
      })
      .populate('serviceId', 'name category description price duration');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isCustomerOwner = booking.customerId?._id?.toString() === req.user._id.toString();
    const isProOwner = booking.professionalId?.userId?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomerOwner && !isProOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking.',
      });
    }

    const bookingObj = booking.toObject();
    if (!isCustomerOwner) {
      delete bookingObj.completionOtp;
    }

    res.json({
      success: true,
      booking: bookingObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (Professional)
// @route   PATCH /api/bookings/:id/status
// @access  Private (Professional)
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, otp } = req.body;
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    if (profile.verificationStatus !== 'Approved') {
      return res.status(403).json({
        success: false,
        message: 'Your professional profile must be approved before managing bookings.',
      });
    }

    const booking = await Booking.findById(req.params.id).select('+completionOtp');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.professionalId.toString() !== profile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage bookings assigned to you.',
      });
    }

    const allowedForPro = ['Accepted', 'Rejected', 'In Progress', 'Completed'];
    if (!allowedForPro.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status update requested by professional.',
      });
    }

    const allowedNext = PERMITTED_STATUS_TRANSITIONS[booking.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition booking from ${booking.status} to ${status}.`,
      });
    }

    if (status === 'Completed') {
      const providedOtp = String(otp || '').trim();
      if (!/^\d{6}$/.test(providedOtp)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter the 6-digit completion OTP provided by the customer.',
        });
      }
      if (providedOtp !== booking.completionOtp) {
        return res.status(400).json({
          success: false,
          message: 'Invalid completion OTP. Please verify the 6-digit code with the customer.',
        });
      }
      booking.completedAt = new Date();
    }

    booking.status = status;
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate('customerId', 'name email phone profileImage')
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name phone profileImage' },
      })
      .populate('serviceId', 'name category price duration');

    res.json({
      success: true,
      message: `Booking marked as ${status}.`,
      booking: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking (Customer)
// @route   PATCH /api/bookings/:id/cancel
// @access  Private (Customer)
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own bookings.',
      });
    }

    const allowedNext = PERMITTED_STATUS_TRANSITIONS[booking.status] || [];
    if (!allowedNext.includes('Cancelled')) {
      return res.status(400).json({
        success: false,
        message: `Bookings with status "${booking.status}" cannot be cancelled.`,
      });
    }

    booking.status = 'Cancelled';
    booking.cancellationReason = req.body.reason ? String(req.body.reason).trim() : 'Cancelled by customer';
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate({
        path: 'professionalId',
        populate: { path: 'userId', select: 'name phone profileImage' },
      })
      .populate('serviceId', 'name category price duration');

    res.json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
};
