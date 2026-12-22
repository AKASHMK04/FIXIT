const ProfessionalProfile = require('../models/ProfessionalProfile');

// @desc    Get professionals for admin verification queue
// @route   GET /api/admin/professionals/pending
// @access  Private (Admin)
const getPendingProfessionals = async (req, res, next) => {
  try {
    const statusFilter = req.query.status;
    const query = {};
    if (statusFilter && statusFilter !== 'All') {
      query.verificationStatus = statusFilter;
    } else if (!statusFilter) {
      query.verificationStatus = 'Pending';
    }

    const professionals = await ProfessionalProfile.find(query)
      .sort({ createdAt: -1 })
      .populate('userId', 'name email phone profileImage createdAt');

    res.json({
      success: true,
      count: professionals.length,
      professionals,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a professional profile
// @route   PATCH /api/admin/professionals/:id/verification
// @access  Private (Admin)
const updateProfessionalVerification = async (req, res, next) => {
  try {
    const { verificationStatus, verificationNotes } = req.body;

    if (!['Approved', 'Rejected', 'Pending'].includes(verificationStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Verification status must be Approved, Rejected, or Pending.',
      });
    }

    const profile = await ProfessionalProfile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Professional profile not found.' });
    }

    profile.verificationStatus = verificationStatus;
    if (verificationNotes !== undefined) {
      profile.verificationNotes = String(verificationNotes).trim();
    }
    await profile.save();

    const updated = await ProfessionalProfile.findById(profile._id).populate(
      'userId',
      'name email phone profileImage'
    );

    res.json({
      success: true,
      message: `Professional marked as ${verificationStatus}.`,
      professional: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPendingProfessionals,
  updateProfessionalVerification,
};
