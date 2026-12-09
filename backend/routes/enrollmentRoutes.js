
const express = require("express");
const router = express.Router();

const {
    enrollCourse,
    getMyEnrollments,
    getCourseStudents
} = require("../controllers/enrollmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Enroll in a course (Students only)
router.post(
    "/:courseId",
    protect,
    authorize("student"),
    enrollCourse
);

// Get my enrolled courses (Students only)
router.get(
    "/my-courses",
    protect,
    authorize("student"),
    getMyEnrollments
);

// Get students enrolled in an instructor's course
router.get(
    "/course/:courseId/students",
    protect,
    authorize("instructor"),
    getCourseStudents
);

module.exports = router;
