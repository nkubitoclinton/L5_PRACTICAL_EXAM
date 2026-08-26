const express = require('express');
const {
  createAttendance,
  getAttendance,
  getAttendanceByDate,
  getAttendanceByStudent,
  bulkCreateAttendance,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').post(createAttendance).get(getAttendance);
router.route('/bulk').post(bulkCreateAttendance);
router.route('/date/:date').get(getAttendanceByDate);
router.route('/student/:studentId').get(getAttendanceByStudent);

module.exports = router;
