const express = require('express');
const router = express.Router();
const {
  getServices,
  getMyServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getServices);
router.get('/my-services', protect, authorize('professional'), getMyServices);
router.get('/:id', getServiceById);
router.post('/', protect, authorize('professional'), upload.single('image'), createService);
router.put('/:id', protect, authorize('professional'), upload.single('image'), updateService);
router.delete('/:id', protect, authorize('professional'), deleteService);

module.exports = router;
