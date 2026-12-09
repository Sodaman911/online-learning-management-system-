
const express = require("express");
const router = express.Router();

const {
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} = require("../controllers/courseController");

const { protect, authorize } = require("../middleware/authMiddleware");

// GET ALL COURSES
router.get("/", getCourses);

// GET SINGLE COURSE
router.get("/:id", getCourseById);

// CREATE COURSE (Instructor only)
router.post("/", protect, authorize("instructor"), createCourse);

// UPDATE COURSE (Instructor only)
router.put("/:id", protect, authorize("instructor"), updateCourse);

// DELETE COURSE (Instructor only)
router.delete("/:id", protect, authorize("instructor"), deleteCourse);

module.exports = router;
