const express = require('express');
const router = express.Router();
const {
  createReview,
  getProfessionalReviews,
  getMyReviews,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my-reviews', protect, authorize('customer', 'professional'), getMyReviews);
router.get('/professional/:professionalId', getProfessionalReviews);
router.post('/', protect, authorize('customer'), createReview);

module.exports = router;
