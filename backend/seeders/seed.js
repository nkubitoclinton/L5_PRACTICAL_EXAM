require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    await User.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    console.log('Existing data cleared');

    const admin = await User.create({
      name: 'School Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });
    console.log('Admin user created: admin@example.com / password123');

    const teacher = await User.create({
      name: 'Jane Teacher',
      email: 'teacher@example.com',
      password: 'password123',
      role: 'teacher',
    });
    console.log('Teacher user created: teacher@example.com / password123');

    const classes = ['L5 SOD', 'L6 SOD', 'L5 ARTS', 'L6 ARTS', 'S3 SCI', 'S4 SCI'];
    const genders = ['Male', 'Female', 'Other'];
    const firstNames = [
      'John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'James', 'Olivia',
      'Robert', 'Ava', 'William', 'Sophia', 'Richard', 'Isabella', 'Joseph',
      'Mia', 'Thomas', 'Amelia', 'Daniel', 'Charlotte',
    ];
    const lastNames = [
      'Doe', 'Smith', 'Johnson', 'Brown', 'Davis', 'Miller', 'Wilson',
      'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris',
    ];

    const students = [];
    const numStudents = 20;

    for (let i = 1; i <= numStudents; i++) {
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[i % lastNames.length];
      const gender = genders[i % genders.length];
      const className = classes[i % classes.length];
      const phone = `078${String(1000000 + i * 12345).padStart(7, '0')}`;
      const studentId = `ST${String(i).padStart(3, '0')}`;

      const student = await Student.create({
        studentId,
        firstName,
        lastName,
        gender,
        className,
        phone,
      });
      students.push(student);
    }
    console.log(`${students.length} students created`);

    const statuses = ['Present', 'Absent', 'Late'];
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    for (let i = 0; i < students.length; i++) {
      const date = new Date(today);
      const status = i % 10 < 7 ? 'Present' : i % 10 < 9 ? 'Absent' : 'Late';

      await Attendance.create({
        student: students[i]._id,
        date,
        status,
        recordedBy: i % 2 === 0 ? admin._id : teacher._id,
      });
    }
    console.log(`Attendance recorded for today (${today.toISOString().split('T')[0]})`);

    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);

    for (let i = 0; i < Math.floor(students.length * 0.8); i++) {
      const status = statuses[i % statuses.length];
      await Attendance.create({
        student: students[i]._id,
        date: yesterday,
        status,
        recordedBy: teacher._id,
      });
    }
    console.log(`Sample attendance recorded for yesterday`);

    console.log('\n========================================');
    console.log('SEED DATA CREATED SUCCESSFULLY');
    console.log('========================================');
    console.log('Admin:    admin@example.com / password123');
    console.log('Teacher:  teacher@example.com / password123');
    console.log(`Students: ${students.length}`);
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
