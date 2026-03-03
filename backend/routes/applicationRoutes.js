const express = require('express');
const router = require('express').Router();
const {
  applyToOpportunity,
  getStudentApplications,
  getOpportunityApplicants,
  updateApplicationStatus,
  markOpportunityCompleted,
  getCertificates,
  verifyCertificate,
  downloadCertificate
} = require('../controllers/applicationController');
const { auth, authorize } = require('../middleware/auth');

router.post('/apply', auth, authorize(['Student']), applyToOpportunity);
router.get('/student', auth, authorize(['Student']), getStudentApplications);
router.get('/opportunity/:opportunityId', auth, authorize(['Company', 'Admin']), getOpportunityApplicants);
router.put('/:id', auth, authorize(['Company', 'Admin']), updateApplicationStatus);
router.post('/complete/:id', auth, authorize(['Company', 'Admin']), markOpportunityCompleted);
router.get('/certificates', auth, authorize(['Student']), getCertificates);
router.get('/verify/:code', verifyCertificate);
router.get('/download/:code', downloadCertificate);

module.exports = router;
