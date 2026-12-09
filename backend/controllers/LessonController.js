
const Lesson = require("../models/Lesson");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Add a lesson
const createLesson = async (req, res) => {
    try {
        const { title, description, videoUrl, order } = req.body;
        const { courseId } = req.params;

        if (!title || order === undefined || !Number.isInteger(Number(order)) || Number(order) < 1) {
            return res.status(400).json({
                message: "Valid title and lesson order are required."
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only add lessons to your own courses."
            });
        }

        const lesson = await Lesson.create({
            course: courseId,
            title,
            description,
            videoUrl,
            order: Number(order)
        });

        res.status(201).json({
            message: "Lesson created successfully.",
            lesson
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get course lessons
const getCourseLessons = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found."
            });
        }

        const isInstructor =
            course.instructor.toString() === req.user.id &&
            req.user.role === "instructor";

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: courseId
        });

        if (!isInstructor && !enrollment) {
            return res.status(403).json({
                message: "You must enroll in this course to view its lessons."
            });
        }

        const lessons = await Lesson.find({ course: courseId })
            .sort({ order: 1 });

        res.status(200).json(lessons);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Update a lesson
const updateLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                message: "Lesson not found."
            });
        }

        const course = await Course.findById(lesson.course);

        if (!course || course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only edit lessons in your own courses."
            });
        }

        const { title, description, videoUrl, order } = req.body;

        if (order !== undefined &&
            (!Number.isInteger(Number(order)) || Number(order) < 1)) {
            return res.status(400).json({
                message: "Lesson order must be a positive integer."
            });
        }

        if (title !== undefined) lesson.title = title;
        if (description !== undefined) lesson.description = description;
        if (videoUrl !== undefined) lesson.videoUrl = videoUrl;
        if (order !== undefined) lesson.order = Number(order);

        await lesson.save();

        res.status(200).json({
            message: "Lesson updated successfully.",
            lesson
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Delete a lesson
const deleteLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                message: "Lesson not found."
            });
        }

        const course = await Course.findById(lesson.course);

        if (!course || course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only delete lessons in your own courses."
            });
        }

        await lesson.deleteOne();

        res.status(200).json({
            message: "Lesson deleted successfully."
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
    createLesson,
    getCourseLessons,
    updateLesson,
    deleteLesson
};


