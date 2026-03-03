const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const User = require('../models/User');
const Certificate = require('../models/Certificate');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const applyToOpportunity = async (req, res) => {
  const { opportunityId } = req.body;
  try {
    const existing = await Application.findOne({ studentId: req.user.id, opportunityId });
    if (existing) {
      return res.status(400).json({ message: 'Already applied' });
    }
    const application = new Application({ studentId: req.user.id, opportunityId });
    await application.save();
    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getStudentApplications = async (req, res) => {
  try {
    const applications = await Application.find({ studentId: req.user.id }).populate('opportunityId');
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getOpportunityApplicants = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.opportunityId);
    if (!opportunity || (opportunity.companyId.toString() !== req.user.id && req.user.role !== 'Admin')) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    const applicants = await Application.find({ opportunityId: req.params.opportunityId }).populate('studentId', '-password');
    res.json(applicants);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateApplicationStatus = async (req, res) => {
  const { status } = req.body;
  try {
    const application = await Application.findById(req.params.id).populate('opportunityId');
    if (!application || (application.opportunityId.companyId.toString() !== req.user.id && req.user.role !== 'Admin')) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    application.status = status;
    application.updatedAt = Date.now();
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const markOpportunityCompleted = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity || (opportunity.companyId.toString() !== req.user.id && req.user.role !== 'Admin')) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    opportunity.status = 'Completed';
    await opportunity.save();

    // Trigger certificate generation for all accepted applicants
    const acceptedApps = await Application.find({ opportunityId: req.params.id, status: 'Accepted' }).populate('studentId');

    for (const app of acceptedApps) {
      const code = crypto.randomBytes(8).toString('hex');
      const certificate = new Certificate({
        studentId: app.studentId._id,
        opportunityId: opportunity._id,
        verificationCode: code,
        studentName: app.studentId.name,
        companyName: opportunity.companyName,
        hours: opportunity.hours,
        issueDate: Date.now()
      });
      await certificate.save();

      // Generate PDF
      const doc = new PDFDocument();
      const fileName = `certificate-${code}.pdf`;
      const filePath = path.join(__dirname, '../../certificates', fileName);
      doc.pipe(fs.createWriteStream(filePath));
      doc.fontSize(25).text('Volunteer Certificate', { align: 'center' });
      doc.moveDown();
      doc.fontSize(18).text(`This is to certify that ${app.studentId.name} has successfully completed the volunteering project "${opportunity.title}" with ${opportunity.companyName}.`, { align: 'center' });
      doc.moveDown();
      doc.fontSize(16).text(`Total Hours: ${opportunity.hours}`, { align: 'center' });
      doc.fontSize(16).text(`Date: ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown();
      doc.fontSize(14).text(`Verification Code: ${code}`, { align: 'center' });
      doc.end();
    }

    res.json({ message: 'Opportunity marked completed and certificates generated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({ studentId: req.user.id });
    res.json(certificates);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const verifyCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ verificationCode: req.params.code });
    if (!certificate) {
      return res.status(404).json({ message: 'Invalid verification code' });
    }
    res.json(certificate);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const downloadCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ verificationCode: req.params.code });
    if (!certificate) return res.status(404).json({ message: 'Not found' });
    const filePath = path.join(__dirname, '../../certificates', `certificate-${req.params.code}.pdf`);
    if (fs.existsSync(filePath)) {
      res.download(filePath);
    } else {
      res.status(404).json({ message: 'PDF file not found' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  applyToOpportunity,
  getStudentApplications,
  getOpportunityApplicants,
  updateApplicationStatus,
  markOpportunityCompleted,
  getCertificates,
  verifyCertificate,
  downloadCertificate
};
