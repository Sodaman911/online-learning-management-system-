
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const courseRoutes = require("./routes/courseRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Online LMS Backend is Running!");
});

// Authentication routes
app.use("/api/auth", authRoutes);

// User routes
app.use("/api/users", userRoutes);

// Course routes
app.use("/api/courses", courseRoutes);

// Enrollment routes
app.use("/api/enrollments", enrollmentRoutes);

// Start server
const PORT = 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();



