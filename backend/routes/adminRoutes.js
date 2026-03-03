const express = require('express');
const router = express.Router();
const { getAllUsers, deleteUser, getStats } = require('../controllers/adminController');
const { auth, authorize } = require('../middleware/auth');

router.get('/users', auth, authorize(['Admin']), getAllUsers);
router.delete('/users/:id', auth, authorize(['Admin']), deleteUser);
router.get('/stats', auth, authorize(['Admin']), getStats);

module.exports = router;
