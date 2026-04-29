const express = require('express');
const router = express.Router();
const { submitContact, getAllContacts, updateContact } = require('../controllers/contactController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', submitContact);
router.get('/admin', protect, adminOnly, getAllContacts);
router.put('/admin/:id', protect, adminOnly, updateContact);

module.exports = router;
