const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
    submitActivation,
    getSoftwareStatus,
    getPlans,
    getSoftwareById,
    createSoftware,
    getSoftwares,
    updateSoftware,
    deleteSoftware
} = require('../controllers/softwareController');

const router = express.Router();

// Public routes
router.get('/plans', getPlans);
router.get('/:id', getSoftwareById);

// Protected routes (User)
router.get('/status', protect, getSoftwareStatus);
router.post('/activate', protect, submitActivation);

// Admin routes
router.get('/', protect, authorize('admin'), getSoftwares);
router.post('/', protect, authorize('admin'), createSoftware);
router.put('/:id', protect, authorize('admin'), updateSoftware);
router.delete('/:id', protect, authorize('admin'), deleteSoftware);

module.exports = router;


