const express = require('express');
const {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(requireRole('admin'), createStudent)
  .get(getStudents);

router
  .route('/:id')
  .get(getStudentById)
  .put(requireRole('admin'), updateStudent)
  .delete(requireRole('admin'), deleteStudent);

module.exports = router;
