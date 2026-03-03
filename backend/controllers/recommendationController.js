const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const { recommendOpportunities } = require('../utils/recommendation');

const getRecommendations = async (req, res) => {
  try {
    const studentId = req.params.studentId || req.user.id;
    const student = await User.findById(studentId);
    if (!student || student.role !== 'Student') {
      return res.status(404).json({ message: 'Student not found' });
    }
    const opportunities = await Opportunity.find({ status: 'Open' });
    const recommended = recommendOpportunities(student, opportunities);
    res.json(recommended);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getRecommendations };
