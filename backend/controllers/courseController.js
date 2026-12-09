
const Course = require("../models/Course");

// CREATE COURSE
const createCourse = async (req, res) => {
    try {
        const { title, description, category, price, image } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                message: "Please fill in all required fields"
            });
        }

        const course = new Course({
            title,
            description,
            category,
            price: price || 0,
            image: image || "",
            instructor: req.user.id
        });

        await course.save();

        res.status(201).json({
            message: "Course created successfully!",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create course",
            error: error.message
        });
    }
};


// GET ALL COURSES
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find()
            .populate("instructor", "name email");

        res.status(200).json({
            message: "Courses retrieved successfully",
            courses
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve courses",
            error: error.message
        });
    }
};


// GET SINGLE COURSE
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate("instructor", "name email");

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json({
            message: "Course retrieved successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve course",
            error: error.message
        });
    }
};


// UPDATE COURSE
const updateCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only update your own courses"
            });
        }

        const { title, description, category, price, image } = req.body;

        if (title !== undefined) course.title = title;
        if (description !== undefined) course.description = description;
        if (category !== undefined) course.category = category;
        if (price !== undefined) course.price = price;
        if (image !== undefined) course.image = image;

        await course.save();

        res.status(200).json({
            message: "Course updated successfully!",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update course",
            error: error.message
        });
    }
};


// DELETE COURSE
const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only delete your own courses"
            });
        }

        await course.deleteOne();

        res.status(200).json({
            message: "Course deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete course",
            error: error.message
        });
    }
};


module.exports = {
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    deleteCourse
};
