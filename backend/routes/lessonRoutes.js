
const express = require("express");
const router = express.Router();

const {
    createLesson,
    getCourseLessons,
    updateLesson,
    deleteLesson
} = require("../controllers/LessonController");

const { protect, authorize } = require("../middleware/authMiddleware");

// View lessons (instructor or enrolled student)
router.get(
    "/:courseId",
    protect,
    getCourseLessons
);

// Add a lesson (instructor only)
router.post(
    "/:courseId",
    protect,
    authorize("instructor"),
    createLesson
);

// Update a lesson (instructor only)
router.put(
    "/:lessonId",
    protect,
    authorize("instructor"),
    updateLesson
);

// Delete a lesson (instructor only)
router.delete(
    "/:lessonId",
    protect,
    authorize("instructor"),
    deleteLesson
);

module.exports = router;


