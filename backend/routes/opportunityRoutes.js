const express = require('express');
const router = express.Router();
const { createOpportunity, getOpportunities, getCompanyOpportunities, updateOpportunity, deleteOpportunity } = require('../controllers/opportunityController');
const { auth, authorize } = require('../middleware/auth');

router.post('/', auth, authorize(['Company', 'Admin']), createOpportunity);
router.get('/', getOpportunities);
router.get('/company', auth, authorize(['Company']), getCompanyOpportunities);
router.put('/:id', auth, authorize(['Company', 'Admin']), updateOpportunity);
router.delete('/:id', auth, authorize(['Company', 'Admin']), deleteOpportunity);

module.exports = router;
