
const User = require("../models/User");

// GET LOGGED-IN USER PROFILE
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("-passwordHash");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile retrieved successfully",
            user: user
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve profile",
            error: error.message
        });
    }
};

module.exports = {
    getProfile
};
