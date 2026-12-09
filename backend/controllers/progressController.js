
const Progress = require("../models/Progress");
const Lesson = require("../models/Lesson");
const Enrollment = require("../models/Enrollment");

// Mark a lesson as completed
const markLessonComplete = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const studentId = req.user.id;

        // Check whether the lesson exists
        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                message: "Lesson not found."
            });
        }

        // Check whether the student is enrolled
        const enrollment = await Enrollment.findOne({
            student: studentId,
            course: lesson.course
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "You must enroll in this course first."
            });
        }

        // Create or update progress
        const progress = await Progress.findOneAndUpdate(
            {
                student: studentId,
                lesson: lessonId
            },
            {
                $set: {
                    course: lesson.course,
                    completed: true,
                    completedAt: new Date()
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Lesson marked as completed!",
            progress
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get student course progress
const getCourseProgress = async (req, res) => {
    try {
        const { courseId } = req.params;
        const studentId = req.user.id;

        // Check enrollment
        const enrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "You must enroll in this course first."
            });
        }

        // Count total lessons
        const totalLessons = await Lesson.countDocuments({
            course: courseId
        });

        // Count completed lessons
        const completedLessons = await Progress.countDocuments({
            student: studentId,
            course: courseId,
            completed: true
        });

        const percentage = totalLessons === 0
            ? 0
            : Math.round((completedLessons / totalLessons) * 100);

        res.status(200).json({
            courseId,
            totalLessons,
            completedLessons,
            remainingLessons: totalLessons - completedLessons,
            completionPercentage: percentage
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    markLessonComplete,
    getCourseProgress
};
