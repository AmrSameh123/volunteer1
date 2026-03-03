const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  opportunityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  verificationCode: { type: String, required: true, unique: true },
  studentName: { type: String, required: true },
  companyName: { type: String, required: true },
  hours: { type: Number, required: true },
  issueDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Certificate', certificateSchema);
