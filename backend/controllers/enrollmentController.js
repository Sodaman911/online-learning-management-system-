
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// ENROLL IN A COURSE
const enrollCourse = async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const studentId = req.user.id;

        // Check if course exists
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                message: "You are already enrolled in this course"
            });
        }

        // Create enrollment
        const enrollment = new Enrollment({
            student: studentId,
            course: courseId
        });

        await enrollment.save();

        res.status(201).json({
            message: "Successfully enrolled in course!",
            enrollment
        });

    } catch (error) {
        // Handle duplicate enrollment
        if (error.code === 11000) {
            return res.status(400).json({
                message: "You are already enrolled in this course"
            });
        }

        res.status(500).json({
            message: "Enrollment failed",
            error: error.message
        });
    }
};


// GET MY ENROLLED COURSES
const getMyEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.user.id
        }).populate("course");

        res.status(200).json({
            message: "Enrolled courses retrieved successfully",
            enrollments
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve enrollments",
            error: error.message
        });
    }
};


// GET STUDENTS ENROLLED IN AN INSTRUCTOR'S COURSE
const getCourseStudents = async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only view students in your own courses"
            });
        }

        const enrollments = await Enrollment.find({
            course: course._id
        }).populate("student", "name email");

        res.status(200).json({
            message: "Enrolled students retrieved successfully",
            enrollments
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve students",
            error: error.message
        });
    }
};


module.exports = {
    enrollCourse,
    getMyEnrollments,
    getCourseStudents
};
