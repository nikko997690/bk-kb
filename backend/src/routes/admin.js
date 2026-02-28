const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

router.use(requireAuth);
router.use(requireRole('ADMIN'));

router.get('/users', adminController.listUsers);
router.post('/add-funds', adminController.addFunds);
router.post('/deduct-funds', adminController.deductFunds);

module.exports = router;
