const Opportunity = require('../models/Opportunity');
const User = require('../models/User');

const createOpportunity = async (req, res) => {
  const { title, description, requiredSkills, location, hours } = req.body;
  try {
    const user = await User.findById(req.user.id);
    const opportunity = new Opportunity({
      title,
      description,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : requiredSkills.split(',').map(s => s.trim()),
      location,
      hours,
      companyId: req.user.id,
      companyName: user.companyName || user.name
    });
    await opportunity.save();
    res.status(201).json(opportunity);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getOpportunities = async (req, res) => {
  try {
    const opportunities = await Opportunity.find({ status: 'Open' });
    res.json(opportunities);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCompanyOpportunities = async (req, res) => {
  try {
    const opportunities = await Opportunity.find({ companyId: req.user.id });
    res.json(opportunities);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateOpportunity = async (req, res) => {
  const { title, description, requiredSkills, location, hours, status } = req.body;
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity || opportunity.companyId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    const updated = await Opportunity.findByIdAndUpdate(req.params.id, { title, description, requiredSkills, location, hours, status }, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteOpportunity = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity || (opportunity.companyId.toString() !== req.user.id && req.user.role !== 'Admin')) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    await Opportunity.findByIdAndDelete(req.params.id);
    res.json({ message: 'Opportunity deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createOpportunity, getOpportunities, getCompanyOpportunities, updateOpportunity, deleteOpportunity };
