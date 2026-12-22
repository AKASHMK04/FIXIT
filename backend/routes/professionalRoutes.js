const express = require('express');
const router = express.Router();
const {
  getProfessionals,
  getProfessionalById,
  getMyProfessionalProfile,
  updateProfessionalProfile,
  updateAvailability,
  getProfessionalBookings,
  getProfessionalOverview,
} = require('../controllers/professionalController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getProfessionals);

// Protected professional routes (must be declared before /:id)
router.get('/profile/me', protect, authorize('professional'), getMyProfessionalProfile);
router.put(
  '/profile',
  protect,
  authorize('professional'),
  upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'identityDocument', maxCount: 1 },
    { name: 'portfolioImages', maxCount: 5 },
  ]),
  updateProfessionalProfile
);
router.put('/availability', protect, authorize('professional'), updateAvailability);
router.get('/bookings', protect, authorize('professional'), getProfessionalBookings);
router.get('/overview', protect, authorize('professional'), getProfessionalOverview);

router.get('/:id', getProfessionalById);

module.exports = router;
