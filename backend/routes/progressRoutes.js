
const express = require("express");
const router = express.Router();

const {
    markLessonComplete,
    getCourseProgress
} = require("../controllers/progressController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Mark a lesson as completed (students only)
router.post(
    "/complete/:lessonId",
    protect,
    authorize("student"),
    markLessonComplete
);

// View progress for a course (students only)
router.get(
    "/:courseId",
    protect,
    authorize("student"),
    getCourseProgress
);

module.exports = router;
