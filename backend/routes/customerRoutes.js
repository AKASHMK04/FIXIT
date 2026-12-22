const express = require('express');
const router = express.Router();
const {
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerOverview,
  getCustomerBookings,
  getSavedProfessionals,
  saveProfessional,
  removeSavedProfessional,
} = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect, authorize('customer'));

router.get('/overview', getCustomerOverview);
router.get('/profile', getCustomerProfile);
router.put('/profile', upload.single('profileImage'), updateCustomerProfile);
router.get('/bookings', getCustomerBookings);
router.get('/saved-professionals', getSavedProfessionals);
router.post('/saved-professionals/:professionalId', saveProfessional);
router.delete('/saved-professionals/:professionalId', removeSavedProfessional);

module.exports = router;
