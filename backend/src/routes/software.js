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

// Protected routes (User)
router.get('/status', protect, getSoftwareStatus);
router.post('/activate', protect, submitActivation);

// Keep fixed paths above the parameter route so they aren't treated as IDs.
router.get('/:id', getSoftwareById);

// Admin routes
router.get('/', protect, authorize('admin'), getSoftwares);
router.post('/', protect, authorize('admin'), createSoftware);
router.put('/:id', protect, authorize('admin'), updateSoftware);
router.delete('/:id', protect, authorize('admin'), deleteSoftware);

module.exports = router;


