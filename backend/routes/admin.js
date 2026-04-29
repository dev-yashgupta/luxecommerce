const express = require('express');
const router = express.Router();
const { getDashboardStats, getCoupons, createCoupon, updateCoupon, deleteCoupon } = require('../controllers/adminController');
const { getAllContacts, updateContact } = require('../controllers/contactController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/dashboard', getDashboardStats);
router.get('/coupons', getCoupons);
router.post('/coupons', createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);
router.get('/contacts', getAllContacts);
router.put('/contacts/:id', updateContact);

module.exports = router;
