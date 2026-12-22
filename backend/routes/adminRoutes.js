const express = require('express');
const router = express.Router();
const {
  getPendingProfessionals,
  updateProfessionalVerification,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/professionals/pending', getPendingProfessionals);
router.patch('/professionals/:id/verification', updateProfessionalVerification);

module.exports = router;
