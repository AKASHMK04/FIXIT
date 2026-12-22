const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.post('/', authorize('customer'), upload.array('attachments', 3), createBooking);
router.get('/my-bookings', authorize('customer', 'professional'), getMyBookings);
router.get('/:id', authorize('customer', 'professional', 'admin'), getBookingById);
router.patch('/:id/status', authorize('professional'), updateBookingStatus);
router.patch('/:id/cancel', authorize('customer'), cancelBooking);

module.exports = router;
