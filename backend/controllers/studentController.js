const asyncHandler = require('express-async-handler');
const Student = require('../models/Student');

const createStudent = asyncHandler(async (req, res) => {
  const { studentId, firstName, lastName, gender, className, phone } = req.body;

  if (!studentId || !firstName || !lastName || !gender || !className) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  if (!['Male', 'Female', 'Other'].includes(gender)) {
    res.status(400);
    throw new Error('Invalid gender value');
  }

  const existing = await Student.findOne({ studentId: studentId.toUpperCase() });
  if (existing) {
    res.status(400);
    throw new Error('Student ID already exists');
  }

  const student = await Student.create({
    studentId: studentId.toUpperCase(),
    firstName,
    lastName,
    gender,
    className,
    phone,
  });

  res.status(201).json(student);
});

const getStudents = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 10 } = req.query;

  let query = {};

  if (search) {
    query = {
      $or: [
        { studentId: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { className: { $regex: search, $options: 'i' } },
      ],
    };
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const total = await Student.countDocuments(query);
  const students = await Student.find(query)
    .sort({ createdAt: -1 })
    .limit(limitNum)
    .skip(skip);

  res.json({
    students,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    total,
  });
});

const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }
  res.json(student);
});

const updateStudent = asyncHandler(async (req, res) => {
  const { studentId, firstName, lastName, gender, className, phone } = req.body;

  const student = await Student.findById(req.params.id);
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }

  if (studentId && studentId.toUpperCase() !== student.studentId) {
    const existing = await Student.findOne({
      studentId: studentId.toUpperCase(),
    });
    if (existing) {
      res.status(400);
      throw new Error('Student ID already exists');
    }
    student.studentId = studentId.toUpperCase();
  }

  if (firstName !== undefined) student.firstName = firstName;
  if (lastName !== undefined) student.lastName = lastName;
  if (gender !== undefined) {
    if (!['Male', 'Female', 'Other'].includes(gender)) {
      res.status(400);
      throw new Error('Invalid gender value');
    }
    student.gender = gender;
  }
  if (className !== undefined) student.className = className;
  if (phone !== undefined) student.phone = phone;

  const updatedStudent = await student.save();
  res.json(updatedStudent);
});

const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    res.status(404);
    throw new Error('Student not found');
  }
  await Student.deleteOne({ _id: req.params.id });
  res.json({ message: 'Student removed successfully' });
});

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
