const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    console.log('Cleared existing data');

    // Create Admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@portal.com',
      password: adminPassword,
      role: 'admin',
    });
    console.log('Admin created: admin@portal.com / admin123');

    // Create Student
    const studentPassword = await bcrypt.hash('student123', 10);
    await User.create({
      name: 'John Student',
      email: 'student@portal.com',
      password: studentPassword,
      role: 'student',
    });
    console.log('Student created: student@portal.com / student123');

    // Create Sample Courses
    const courses = [
      { title: 'Introduction to Python Programming', description: 'Learn Python fundamentals, data types, control flow, functions, and object-oriented programming from scratch.', instructor: 'Dr. Sarah Johnson', category: 'Programming', duration: '10 weeks', credits: 3, maxEnrollment: 40 },
      { title: 'Web Development with React JS', description: 'Master React JS including hooks, context API, routing, and building real-world applications with modern tooling.', instructor: 'Prof. Michael Chen', category: 'Programming', duration: '12 weeks', credits: 4, maxEnrollment: 35 },
      { title: 'UI/UX Design Fundamentals', description: 'Understand design principles, wireframing, prototyping, and user research to create exceptional digital experiences.', instructor: 'Ms. Emily Davis', category: 'Design', duration: '8 weeks', credits: 3, maxEnrollment: 25 },
      { title: 'Business Analytics & Data Visualization', description: 'Learn to analyze business data using Excel, Tableau, and Python. Create insightful dashboards and reports.', instructor: 'Dr. Robert Williams', category: 'Business', duration: '9 weeks', credits: 3, maxEnrollment: 30 },
      { title: 'Calculus for Engineers', description: 'Comprehensive coverage of differential and integral calculus with engineering applications and problem-solving techniques.', instructor: 'Prof. Lisa Anderson', category: 'Mathematics', duration: '16 weeks', credits: 4, maxEnrollment: 50 },
      { title: 'Introduction to Machine Learning', description: 'Explore supervised and unsupervised learning, model evaluation, feature engineering, and real-world ML applications.', instructor: 'Dr. James Wilson', category: 'Science', duration: '14 weeks', credits: 4, maxEnrollment: 30 },
      { title: 'Digital Marketing Essentials', description: 'Master SEO, social media marketing, email campaigns, and analytics to grow businesses online effectively.', instructor: 'Ms. Rachel Brown', category: 'Business', duration: '6 weeks', credits: 2, maxEnrollment: 45 },
      { title: 'Mandarin Chinese for Beginners', description: 'Learn Mandarin Chinese pronunciation, vocabulary, grammar, and conversational skills for everyday situations.', instructor: 'Ms. Wei Zhang', category: 'Language', duration: '12 weeks', credits: 3, maxEnrollment: 20 },
    ];

    for (const course of courses) {
      await Course.create({ ...course, createdBy: admin._id });
    }
    console.log(`${courses.length} courses created`);

    console.log('\n✅ Seed completed successfully!');
    console.log('='.repeat(40));
    console.log('Admin:   admin@portal.com   / admin123');
    console.log('Student: student@portal.com / student123');
    console.log('='.repeat(40));
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
