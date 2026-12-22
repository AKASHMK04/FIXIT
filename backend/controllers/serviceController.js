const Service = require('../models/Service');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const Booking = require('../models/Booking');
const { SERVICE_CATEGORIES } = require('../constants/categories');

// @desc    Get all active services from approved, available professionals
// @route   GET /api/services
// @access  Public
const getServices = async (req, res, next) => {
  try {
    const {
      category,
      search,
      location,
      minPrice,
      maxPrice,
      minRating,
      professionalId,
      sort = 'rating',
      page = 1,
      limit = 24,
    } = req.query;

    const serviceQuery = { isActive: true };
    if (category && category !== 'All') {
      serviceQuery.category = category;
    }
    if (professionalId) {
      serviceQuery.professionalId = professionalId;
    }
    if (minPrice || maxPrice) {
      serviceQuery.price = {};
      if (minPrice) serviceQuery.price.$gte = Number(minPrice);
      if (maxPrice) serviceQuery.price.$lte = Number(maxPrice);
    }

    const services = await Service.find(serviceQuery)
      .populate({
        path: 'professionalId',
        match: { verificationStatus: 'Approved', isAvailable: true },
        populate: { path: 'userId', select: 'name profileImage phone' },
      })
      .lean();

    let filtered = services.filter((s) => s.professionalId && s.professionalId.userId);

    if (location && location.trim()) {
      const loc = location.trim().toLowerCase();
      filtered = filtered.filter((s) => {
        const cityMatch = s.professionalId.city?.toLowerCase().includes(loc);
        const areaMatch = s.professionalId.serviceAreas?.some((a) => a.toLowerCase().includes(loc));
        return cityMatch || areaMatch;
      });
    }

    if (minRating) {
      const minR = Number(minRating);
      filtered = filtered.filter((s) => (s.professionalId.averageRating || 0) >= minR);
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter((s) => {
        const nameMatch = s.name.toLowerCase().includes(q);
        const descMatch = s.description.toLowerCase().includes(q);
        const catMatch = s.category.toLowerCase().includes(q);
        const proNameMatch = s.professionalId.userId.name.toLowerCase().includes(q);
        return nameMatch || descMatch || catMatch || proNameMatch;
      });
    }

    if (sort === 'price_asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else {
      filtered.sort(
        (a, b) => (b.professionalId.averageRating || 0) - (a.professionalId.averageRating || 0)
      );
    }

    const total = filtered.length;
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(50, Number(limit)));
    const paginated = filtered.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      services: paginated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get services created by logged-in professional
// @route   GET /api/services/my-services
// @access  Private (Professional)
const getMyServices = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const services = await Service.find({ professionalId: profile._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate({
      path: 'professionalId',
      populate: { path: 'userId', select: 'name profileImage phone' },
    });

    if (!service || !service.professionalId) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    res.json({
      success: true,
      service,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new service
// @route   POST /api/services
// @access  Private (Professional)
const createService = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const { name, category, description, price, duration, isActive } = req.body;

    if (!name || !category || !description || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Service name, category, description, and price are required.',
      });
    }

    if (!SERVICE_CATEGORIES.includes(category)) {
      return res.status(400).json({ success: false, message: 'Invalid service category.' });
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 50) {
      return res.status(400).json({
        success: false,
        message: 'Estimated price must be at least ₹50.',
      });
    }

    const service = await Service.create({
      professionalId: profile._id,
      name: name.trim(),
      category,
      description: description.trim(),
      price: numericPrice,
      duration: duration ? duration.trim() : '60 mins',
      image: req.file ? `/uploads/${req.file.filename}` : '',
      isActive: isActive !== undefined ? isActive === true || isActive === 'true' : true,
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      service,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own service
// @route   PUT /api/services/:id
// @access  Private (Professional)
const updateService = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    if (service.professionalId.toString() !== profile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this service.',
      });
    }

    const { name, category, description, price, duration, isActive } = req.body;

    if (name !== undefined) service.name = name.trim();
    if (category !== undefined) {
      if (!SERVICE_CATEGORIES.includes(category)) {
        return res.status(400).json({ success: false, message: 'Invalid service category.' });
      }
      service.category = category;
    }
    if (description !== undefined) service.description = description.trim();
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 50) {
        return res.status(400).json({
          success: false,
          message: 'Estimated price must be at least ₹50.',
        });
      }
      service.price = numericPrice;
    }
    if (duration !== undefined) service.duration = duration.trim();
    if (isActive !== undefined) {
      service.isActive = isActive === true || isActive === 'true';
    }
    if (req.file) {
      service.image = `/uploads/${req.file.filename}`;
    }

    await service.save();

    res.json({
      success: true,
      message: 'Service updated successfully.',
      service,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete own service
// @route   DELETE /api/services/:id
// @access  Private (Professional)
const deleteService = async (req, res, next) => {
  try {
    const profile = await ProfessionalProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    if (service.professionalId.toString() !== profile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this service.',
      });
    }

    const activeBooking = await Booking.findOne({
      serviceId: service._id,
      status: { $in: ['Pending', 'Accepted', 'In Progress'] },
    });

    if (activeBooking) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a service with active bookings. Disable it instead.',
      });
    }

    await Service.findByIdAndDelete(service._id);

    res.json({
      success: true,
      message: 'Service deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServices,
  getMyServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
