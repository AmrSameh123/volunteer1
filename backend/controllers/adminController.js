const User = require('../models/User');
const Opportunity = require('../models/Opportunity');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getStats = async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    const studentsCount = await User.countDocuments({ role: 'Student' });
    const companiesCount = await User.countDocuments({ role: 'Company' });
    const opportunitiesCount = await Opportunity.countDocuments();
    res.json({ usersCount, studentsCount, companiesCount, opportunitiesCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAllUsers, deleteUser, getStats };
