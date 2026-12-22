const User = require('../models/User');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { SERVICE_CATEGORIES, WORKING_DAYS } = require('../constants/categories');
const { sanitizeUser } = require('./authController');

// @desc    List approved and available professionals with filters
// @route   GET /api/professionals
// @access  Public
const getProfessionals = async (req, res, next) => {
  try {
    const {
      category,
      search,
      location,
      minRating,
      minPrice,
      maxPrice,
      sort = 'rating',
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {
      verificationStatus: 'Approved',
      isAvailable: true,
    };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (minRating) {
      filter.averageRating = { $gte: Number(minRating) };
    }

    if (location && location.trim()) {
      const locRegex = new RegExp(location.trim(), 'i');
      filter.$or = [{ city: locRegex }, { serviceAreas: locRegex }];
    }

    let professionals = await ProfessionalProfile.find(filter)
      .populate('userId', 'name profileImage phone')
      .lean();

    const proIds = professionals.map((p) => p._id);
    const activeServices = await Service.find({
      professionalId: { $in: proIds },
      isActive: true,
    }).lean();

    const servicesByPro = {};
    for (const s of activeServices) {
      const pid = s.professionalId.toString();
      if (!servicesByPro[pid]) servicesByPro[pid] = [];
      servicesByPro[pid].push(s);
    }

    let enriched = professionals
      .filter((p) => p.userId)
      .map((p) => {
        const proServices = servicesByPro[p._id.toString()] || [];
        const startingPrice =
          proServices.length > 0 ? Math.min(...proServices.map((s) => s.price)) : null;
        return {
          ...p,
          services: proServices,
          activeServicesCount: proServices.length,
          startingPrice,
        };
      });

    // Search filter across name, category, skills, bio, service names
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      enriched = enriched.filter((p) => {
        const nameMatch = p.userId?.name?.toLowerCase().includes(q);
        const catMatch = p.category?.toLowerCase().includes(q);
        const bioMatch = p.bio?.toLowerCase().includes(q);
        const skillMatch = p.skills?.some((sk) => sk.toLowerCase().includes(q));
        const serviceMatch = p.services?.some(
          (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
        );
        return nameMatch || catMatch || bioMatch || skillMatch || serviceMatch;
      });
    }

    // Price filtering based on startingPrice or service prices
    if (minPrice) {
      const minP = Number(minPrice);
      enriched = enriched.filter((p) => p.startingPrice !== null && p.startingPrice >= minP);
    }
    if (maxPrice) {
      const maxP = Number(maxPrice);
      enriched = enriched.filter((p) => p.startingPrice !== null && p.startingPrice <= maxP);
    }

    // Sorting
    if (sort === 'price_asc') {
      enriched.sort((a, b) => (a.startingPrice ?? Infinity) - (b.startingPrice ?? Infinity));
    } else if (sort === 'price_desc') {
      enriched.sort((a, b) => (b.startingPrice ?? -1) - (a.startingPrice ?? -1));
    } else if (sort === 'experience') {
      enriched.sort((a, b) => b.experience - a.experience);
    } else {
      enriched.sort((a, b) => {
        if (b.averageRating !== a.averageRating) return b.averageRating - a.averageRating;
        return b.totalReviews - a.totalReviews;
      });
    }

    const total = enriched.length;
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(50, Number(limit)));
    const paginated = enriched.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      professionals: paginated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single professional public detail page
// @route   GET /api/professionals/:id
// @access  Public
const getProfessionalById = async (req, res, next) => {
  try {
    const professional = await ProfessionalProfile.findById(req.params.id)
      .populate('userId', 'name profileImage phone email')
      .lean();

    if (!professional || !professional.userId) {
      return res.status(404).json({ success: false, message: 'Professional not found.' });
    }

    if (professional.verificationStatus !== 'Approved') {
      return res.status(404).json({
        success: false,
        message: 'This professional profile is not publicly available yet.',
      });
    }

    const [services, reviews, activeBookings] = await Promise.all([
      Service.find({ professionalId: professional._id, isActive: true }).sort({ price: 1 }).lean(),
      Review.find({ professionalId: professional._id })
        .sort({ createdAt: -1 })
        .populate('customerId', 'name profileImage')
        .lean(),
      Booking.find({
        professionalId: professional._id,
        status: { $in: ['Pending', 'Accepted', 'In Progress'] },
        bookingDate: { $gte: new Date(new Date().setUTCHours(0, 0, 0, 0)) },
      })
        .select('bookingDate timeSlot')
        .lean(),
    ]);

    const startingPrice = services.length > 0 ? Math.min(...services.map((s) => s.price)) : null;

    res.json({
      success: true,
      professional: {
        ...professional,
        startingPrice,
      },
      services,
      reviews,
      bookedSlots: activeBookings.map((b) => ({
        date: new Date(b.bookingDate).toISOString().split('T')[0],
        timeSlot: b.timeSlot,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in professional's profile
// @route   GET /api/professionals/profile/me
// @access  Private (Professional)
const getMyProfessionalProfile = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email phone profileImage'
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Professional profile not found.',
      });
    }

    res.json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in professional's profile
// @route   PUT /api/professionals/profile
// @access  Private (Professional)
const updateProfessionalProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });

    if (!user || !profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const {
      name,
      phone,
      category,
      skills,
      experience,
      bio,
      city,
      serviceAreas,
      certifications,
      availability,
    } = req.body;

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (phone !== undefined && phone.trim()) user.phone = phone.trim();

    if (req.files?.profileImage?.[0]) {
      user.profileImage = `/uploads/${req.files.profileImage[0].filename}`;
    } else if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    if (req.files?.identityDocument?.[0]) {
      profile.identityDocument = `/uploads/${req.files.identityDocument[0].filename}`;
    }

    if (req.files?.portfolioImages?.length) {
      const newPaths = req.files.portfolioImages.map((f) => `/uploads/${f.filename}`);
      profile.portfolioImages = [...(profile.portfolioImages || []), ...newPaths].slice(0, 8);
    }

    if (category !== undefined) {
      if (!SERVICE_CATEGORIES.includes(category)) {
        return res.status(400).json({ success: false, message: 'Invalid service category.' });
      }
      profile.category = category;
    }

    if (experience !== undefined) {
      const expNum = Number(experience);
      if (Number.isNaN(expNum) || expNum < 0) {
        return res.status(400).json({ success: false, message: 'Invalid years of experience.' });
      }
      profile.experience = expNum;
    }

    if (bio !== undefined) profile.bio = bio.trim();
    if (city !== undefined && city.trim()) profile.city = city.trim();

    const parseArrayField = (val) => {
      if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
      if (typeof val === 'string') {
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
        } catch {
          return val
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean);
        }
      }
      return [];
    };

    if (skills !== undefined) profile.skills = parseArrayField(skills);
    if (serviceAreas !== undefined) profile.serviceAreas = parseArrayField(serviceAreas);
    if (certifications !== undefined) profile.certifications = parseArrayField(certifications);

    if (availability !== undefined) {
      let avail = availability;
      if (typeof availability === 'string') {
        try {
          avail = JSON.parse(availability);
        } catch {
          avail = null;
        }
      }
      if (avail && typeof avail === 'object') {
        if (Array.isArray(avail.days)) {
          profile.availability.days = avail.days.filter((d) => WORKING_DAYS.includes(d));
        }
        if (avail.startTime) profile.availability.startTime = avail.startTime;
        if (avail.endTime) profile.availability.endTime = avail.endTime;
      }
    }

    await user.save();
    await profile.save();

    const updatedProfile = await ProfessionalProfile.findById(profile._id).populate(
      'userId',
      'name email phone profileImage'
    );

    res.json({
      success: true,
      message: 'Professional profile updated successfully.',
      user: sanitizeUser(user),
      profile: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update professional availability settings
// @route   PUT /api/professionals/availability
// @access  Private (Professional)
const updateAvailability = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const { days, startTime, endTime, isAvailable } = req.body;

    if (Array.isArray(days)) {
      profile.availability.days = days.filter((d) => WORKING_DAYS.includes(d));
    }
    if (startTime) profile.availability.startTime = startTime;
    if (endTime) profile.availability.endTime = endTime;
    if (typeof isAvailable === 'boolean') profile.isAvailable = isAvailable;

    if (profile.availability.startTime >= profile.availability.endTime) {
      return res.status(400).json({
        success: false,
        message: 'Working end time must be later than working start time.',
      });
    }

    await profile.save();

    res.json({
      success: true,
      message: 'Availability updated successfully.',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings assigned to logged-in professional
// @route   GET /api/professionals/bookings
// @access  Private (Professional)
const getProfessionalBookings = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const query = { professionalId: profile._id };
    if (req.query.status && req.query.status !== 'All') {
      if (req.query.status === 'Active') {
        query.status = { $in: ['Accepted', 'In Progress'] };
      } else {
        query.status = req.query.status;
      }
    }

    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .populate('customerId', 'name email phone profileImage')
      .populate('serviceId', 'name category price duration');

    res.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get professional dashboard overview & estimated earnings
// @route   GET /api/professionals/overview
// @access  Private (Professional)
const getProfessionalOverview = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const [bookings, servicesCount, recentReviews] = await Promise.all([
      Booking.find({ professionalId: profile._id })
        .sort({ createdAt: -1 })
        .populate('customerId', 'name phone profileImage')
        .populate('serviceId', 'name category price duration'),
      Service.countDocuments({ professionalId: profile._id }),
      Review.find({ professionalId: profile._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customerId', 'name profileImage'),
    ]);

    const completedBookings = bookings.filter((b) => b.status === 'Completed');
    const estimatedEarnings = completedBookings.reduce((sum, b) => sum + (b.estimatedPrice || 0), 0);

    // Build monthly estimated earnings for chart (last 6 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      monthlyMap[key] = { month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`, earnings: 0, jobs: 0 };
    }
    for (const b of completedBookings) {
      const d = new Date(b.completedAt || b.updatedAt || b.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (monthlyMap[key]) {
        monthlyMap[key].earnings += b.estimatedPrice || 0;
        monthlyMap[key].jobs += 1;
      }
    }

    const stats = {
      totalBookings: bookings.length,
      pendingRequests: bookings.filter((b) => b.status === 'Pending').length,
      acceptedBookings: bookings.filter((b) => ['Accepted', 'In Progress'].includes(b.status)).length,
      completedJobs: completedBookings.length,
      estimatedEarnings,
      averageRating: profile.averageRating,
      totalReviews: profile.totalReviews,
      servicesCount,
    };

    res.json({
      success: true,
      profile,
      stats,
      monthlyEarnings: Object.values(monthlyMap),
      recentRequests: bookings.filter((b) => b.status === 'Pending').slice(0, 5),
      upcomingAppointments: bookings
        .filter((b) => ['Accepted', 'In Progress'].includes(b.status))
        .slice(0, 5),
      completedBookings: completedBookings.slice(0, 10),
      recentReviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfessionals,
  getProfessionalById,
  getMyProfessionalProfile,
  updateProfessionalProfile,
  updateAvailability,
  getProfessionalBookings,
  getProfessionalOverview,
};
