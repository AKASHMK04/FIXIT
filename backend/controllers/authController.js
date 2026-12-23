const User = require('../models/User');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const { SERVICE_CATEGORIES } = require('../constants/categories');
const { generateTokenAndSetCookie, clearAuthCookie } = require('../utils/generateToken');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  profileImage: user.profileImage,
  addresses: user.addresses || [],
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// @desc    Register a new customer or professional
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      confirmPassword,
      role,
      category,
      city,
      experience,
    } = req.body;

    // Never allow admin registration through public endpoint
    const accountRole = role === 'professional' ? 'professional' : role === 'customer' ? 'customer' : null;
    if (!accountRole) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account role. Must be customer or professional.',
      });
    }

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, phone number, and password.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    if (accountRole === 'professional') {
      if (!category || !SERVICE_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: 'Please select a valid primary service category.',
        });
      }
      if (!city || !city.trim()) {
        return res.status(400).json({
          success: false,
          message: 'City / service location is required for professionals.',
        });
      }
      const parsedExp = Number(experience);
      if (experience === undefined || experience === '' || Number.isNaN(parsedExp) || parsedExp < 0) {
        return res.status(400).json({
          success: false,
          message: 'Please enter valid years of experience.',
        });
      }
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password,
      role: accountRole,
    });

    let professionalProfile = null;
    if (accountRole === 'professional') {
      try {
        professionalProfile = await ProfessionalProfile.create({
          userId: user._id,
          category,
          city: city.trim(),
          serviceAreas: [city.trim()],
          experience: Number(experience),
          verificationStatus: 'Pending',
        });
      } catch (profileErr) {
        await User.findByIdAndDelete(user._id);
        throw profileErr;
      }
    }

    const token = generateTokenAndSetCookie(res, user._id, user.role);

    res.status(201).json({
      success: true,
      message:
        accountRole === 'professional'
          ? 'Professional account created. Complete your profile while awaiting verification.'
          : 'Customer account created successfully.',
      token,
      user: sanitizeUser(user),
      professionalProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user and set HttpOnly cookie
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password, loginAs } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Enforce separate login experiences when loginAs is specified
    if (loginAs && ['customer', 'professional', 'admin'].includes(loginAs) && user.role !== loginAs) {
      const portalMap = {
        customer: 'Customer Login',
        professional: 'Professional Login',
        admin: 'Admin Login',
      };
      return res.status(403).json({
        success: false,
        message: `This account is registered as a ${user.role}. Please use the ${portalMap[user.role]} page.`,
      });
    }

    let professionalProfile = null;
    if (user.role === 'professional') {
      professionalProfile = await ProfessionalProfile.findOne({ userId: user._id });
    }

    const token = generateTokenAndSetCookie(res, user._id, user.role);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: sanitizeUser(user),
      professionalProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log out user and clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// @desc    Get currently authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    let professionalProfile = null;
    if (req.user.role === 'professional') {
      professionalProfile = await ProfessionalProfile.findOne({ userId: req.user._id });
    }

    res.json({
      success: true,
      user: sanitizeUser(req.user),
      professionalProfile,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  sanitizeUser,
};
