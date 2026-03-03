const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('./models/User');
const Opportunity = require('./models/Opportunity');

dotenv.config();

const app = express();

// Ensure directories exist
const uploadDir = path.join(__dirname, '../uploads');
const certDir = path.join(__dirname, '../certificates');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(certDir)) fs.mkdirSync(certDir);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/opportunities', require('./routes/opportunityRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/recommendations', require('./routes/recommendationRoutes'));

// Static folders
app.use('/certificates', express.static(certDir));
app.use('/uploads', express.static(uploadDir));

// MongoDB Connection
const setupDB = async () => {
  let mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    const mongoServer = await MongoMemoryServer.create();
    mongoUri = mongoServer.getUri();
    console.log(`Using in-memory MongoDB at: ${mongoUri}`);
  }

  await mongoose.connect(mongoUri)
    .then(() => {
      console.log('MongoDB connected');
      seedData();
    })
    .catch(err => console.log('MongoDB connection error:', err));
};

setupDB();

// Seeding Data
async function seedData() {
  try {
    const adminExists = await User.findOne({ role: 'Admin' });
    if (!adminExists) {
      const admin = new User({
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'adminpassword',
        role: 'Admin'
      });
      await admin.save();
      console.log('Admin user seeded');
    }

    const companyExists = await User.findOne({ role: 'Company' });
    let companyId;
    let companyName;
    if (!companyExists) {
      const company = new User({
        name: 'Tech Corp',
        companyName: 'Tech Corp',
        email: 'company@test.com',
        password: 'companypassword',
        role: 'Company',
        bio: 'Leading tech company looking for volunteers.'
      });
      const savedCompany = await company.save();
      companyId = savedCompany._id;
      companyName = savedCompany.companyName;
      console.log('Company user seeded');
    } else {
      companyId = companyExists._id;
      companyName = companyExists.companyName;
    }

    const studentExists = await User.findOne({ role: 'Student' });
    if (!studentExists) {
      const student = new User({
        name: 'John Doe',
        email: 'student@test.com',
        password: 'studentpassword',
        role: 'Student',
        skills: ['JavaScript', 'HTML', 'CSS', 'Node.js'],
        bio: 'Passionate computer science student.'
      });
      await student.save();
      console.log('Student user seeded');
    }

    const oppExists = await Opportunity.findOne();
    if (!oppExists && companyId) {
      const opp = new Opportunity({
        title: 'Fullstack Web Development',
        description: 'Help us build an open-source platform for social good.',
        requiredSkills: ['JavaScript', 'Node.js', 'HTML'],
        companyId: companyId,
        companyName: companyName,
        location: 'Remote',
        hours: 10
      });
      await opp.save();
      console.log('Demo opportunity seeded');
    }
  } catch (err) {
    console.log('Error seeding data:', err);
  }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
