

const API_URL = "https://pathshala-backend-2lo7.onrender.com/api";

console.log("Pathshala JavaScript loaded!");


// =====================================
// STUDENT REGISTRATION
// =====================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("message");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            return;
        }

        try {

            message.textContent = "Creating your account...";

            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed");
            }

            message.textContent = data.message;

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {

            message.textContent = error.message;
            console.error("Registration error:", error);

        }
    });
}


// =====================================
// USER LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        try {

            message.textContent = "Logging in...";

            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem("currentUser", JSON.stringify(data.user));

            message.textContent = "Login successful!";

            setTimeout(() => {

                if (data.user.role === "instructor") {

                    window.location.href = "instructor-dashboard.html";

                } else if (data.user.role === "admin") {

                    window.location.href = "admin-dashboard.html";

                } else {

                    window.location.href = "student-dashboard.html";

                }

            }, 1000);

        } catch (error) {

            message.textContent = error.message;
            console.error("Login error:", error);

        }
    });
}


// =====================================
// STUDENT DASHBOARD
// =====================================

const studentName = document.getElementById("studentName");
const studentEmail = document.getElementById("studentEmail");

if (studentName && studentEmail) {

    const currentUser = JSON.parse(
        sessionStorage.getItem("currentUser") || "{}"
    );

    if (currentUser.role === "instructor") {

        window.location.href = "instructor-dashboard.html";

    } else if (currentUser.role === "admin") {

        window.location.href = "admin-dashboard.html";

    } else {

        loadDashboard();

    }
}


async function loadDashboard() {

    const token = sessionStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const headers = {
        "Authorization": `Bearer ${token}`
    };

    try {

        // Load student profile
        const profileResponse = await fetch(
            `${API_URL}/users/profile`,
            { headers }
        );

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
            throw new Error(profileData.message || "Could not load profile");
        }

        const user = profileData.user;

        document.getElementById("dashboardWelcome").textContent =
            `Welcome, ${user.name}!`;

        document.getElementById("studentName").textContent =
            `Name: ${user.name}`;

        document.getElementById("studentEmail").textContent =
            `Email: ${user.email}`;

        document.getElementById("studentRole").textContent =
            `Role: ${user.role}`;

        document.getElementById("dashboardEmail").textContent =
            "Continue your learning journey with Pathshala.";

        // Load enrolled courses
        const enrollmentResponse = await fetch(
            `${API_URL}/enrollments/my-courses`,
            { headers }
        );

        const enrollmentData = await enrollmentResponse.json();

        if (!enrollmentResponse.ok) {
            throw new Error(enrollmentData.message || "Could not load courses");
        }

        const courses = enrollmentData.enrollments || [];

        const coursesContainer = document.getElementById("enrolledCourses");
        const progressContainer = document.getElementById("courseProgress");

        coursesContainer.innerHTML = "";
        progressContainer.innerHTML = "";

        if (courses.length === 0) {

            coursesContainer.textContent =
                "You have not enrolled in any courses yet.";

            progressContainer.textContent =
                "No course progress available.";

            return;
        }

        for (const enrollment of courses) {

            const course = enrollment.course;

            if (!course) continue;

            // Create course card
            const courseCard = document.createElement("div");
            courseCard.className = "course-card";

            const courseTitle = document.createElement("h4");
            courseTitle.textContent = course.title;

            const courseDescription = document.createElement("p");
            courseDescription.textContent = course.description || "";

            const openButton = document.createElement("button");
            openButton.textContent = "Open Course";

            openButton.addEventListener("click", function() {

                window.location.href =
                    `course-learning.html?courseId=${course._id}`;

            });

            courseCard.appendChild(courseTitle);
            courseCard.appendChild(courseDescription);
            courseCard.appendChild(openButton);

            coursesContainer.appendChild(courseCard);

            // Load course progress
            const progressResponse = await fetch(
                `${API_URL}/progress/${course._id}`,
                { headers }
            );

            const progressData = await progressResponse.json();

            if (!progressResponse.ok) {
                throw new Error(progressData.message || "Could not load progress");
            }

            const progressCard = document.createElement("div");

            const progressTitle = document.createElement("h4");
            progressTitle.textContent = course.title;

            const progressText = document.createElement("p");
            progressText.textContent =
                `${progressData.completedLessons} of ${progressData.totalLessons} lessons completed`;

            const percentage = document.createElement("p");
            percentage.textContent =
                `${progressData.completionPercentage}% complete`;

            progressCard.appendChild(progressTitle);
            progressCard.appendChild(progressText);
            progressCard.appendChild(percentage);

            progressContainer.appendChild(progressCard);
        }

    } catch (error) {

        console.error("Dashboard error:", error);

        document.getElementById("enrolledCourses").textContent =
            "Unable to load courses: " + error.message;

        document.getElementById("courseProgress").textContent =
            "Unable to load progress.";

    }
}


// =====================================
// DISPLAY COURSES FROM MONGODB
// =====================================

const courseContainer = document.getElementById("courseContainer");

if (courseContainer) {
    loadCourses();
}


async function loadCourses() {

    try {

        const response = await fetch(`${API_URL}/courses`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load courses");
        }

        courseContainer.innerHTML = "";

        if (!data.courses || data.courses.length === 0) {

            courseContainer.textContent = "No courses are available yet.";
            return;
        }

        data.courses.forEach(course => {

            const card = document.createElement("div");
            card.className = "course-card";

            const title = document.createElement("h3");
            title.textContent = course.title;

            const description = document.createElement("p");
            description.textContent =
                course.description || "No description available.";

            const category = document.createElement("p");
            category.textContent = `Category: ${course.category}`;

            const price = document.createElement("p");
            price.textContent =
                course.price === 0 ? "Free" : `Price: ${course.price}`;

            const button = document.createElement("button");
            button.textContent = "Enroll Now";

            // Enroll student in course
            button.addEventListener("click", async function() {

                const token = sessionStorage.getItem("token");

                if (!token) {

                    alert("Please log in before enrolling in a course.");
                    window.location.href = "login.html";
                    return;

                }

                const currentUser = JSON.parse(
                    sessionStorage.getItem("currentUser") || "{}"
                );

                if (currentUser.role !== "student") {

                    alert("Only students can enroll in courses.");
                    return;

                }

                try {

                    button.disabled = true;
                    button.textContent = "Enrolling...";

                    const response = await fetch(
                        `${API_URL}/enrollments/${course._id}`,
                        {
                            method: "POST",
                            headers: {
                                "Authorization": `Bearer ${token}`,
                                "Content-Type": "application/json"
                            }
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message || "Enrollment failed");
                    }

                    button.textContent = "Enrolled!";

                    alert(`Successfully enrolled in ${course.title}!`);

                } catch (error) {

                    alert(error.message);

                    button.disabled = false;
                    button.textContent = "Enroll Now";

                }
            });

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(category);
            card.appendChild(price);
            card.appendChild(button);

            courseContainer.appendChild(card);

        });

    } catch (error) {

        console.error("Course loading error:", error);

        courseContainer.innerHTML =
            `<p>Unable to load courses: ${error.message}</p>`;

    }
}


// =====================================
// COURSE LEARNING PAGE
// =====================================

const lessonContainer = document.getElementById("lessonContainer");

if (lessonContainer) {
    loadCourseLearning();
}


async function loadCourseLearning() {

    const token = sessionStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("courseId");

    const headers = {
        "Authorization": `Bearer ${token}`
    };

    const message = document.getElementById("pageMessage");

    if (!courseId) {
        message.textContent = "Course ID is missing.";
        return;
    }

    try {

        // Get course information
        const courseResponse = await fetch(
            `${API_URL}/courses/${courseId}`
        );

        const courseData = await courseResponse.json();

        if (!courseResponse.ok) {
            throw new Error(courseData.message || "Could not load course");
        }

        const course = courseData.course;

        document.getElementById("courseTitle").textContent =
            course.title;

        document.getElementById("courseDescription").textContent =
            course.description || "";

        // Get course lessons
        const lessonResponse = await fetch(
            `${API_URL}/lessons/${courseId}`,
            { headers }
        );

        const lessonData = await lessonResponse.json();

        if (!lessonResponse.ok) {
            throw new Error(lessonData.message || "Could not load lessons");
        }

        const lessons = lessonData.lessons || [];

        // Load course progress
        await loadCourseProgress(courseId, headers);

        lessonContainer.innerHTML = "";

        if (lessons.length === 0) {

            lessonContainer.textContent =
                "No lessons have been added to this course yet.";

            return;
        }

        // Display each lesson
        lessons.forEach(lesson => {

            const lessonCard = document.createElement("div");
            lessonCard.className = "course-card";

            const lessonTitle = document.createElement("h3");
            lessonTitle.textContent =
                `Lesson ${lesson.order}: ${lesson.title}`;

            const lessonDescription = document.createElement("p");
            lessonDescription.textContent =
                lesson.description || "No description available.";

            lessonCard.appendChild(lessonTitle);
            lessonCard.appendChild(lessonDescription);

            // Display embedded video
            if (lesson.videoUrl) {

                const videoContainer = document.createElement("div");

                videoContainer.style.width = "100%";
                videoContainer.style.margin = "15px 0";

                const video = document.createElement("iframe");

                video.src = getEmbedUrl(lesson.videoUrl);
                video.width = "100%";
                video.height = "315";
                video.style.border = "none";
                video.style.borderRadius = "10px";

                video.allow =
                    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";

                video.allowFullscreen = true;
                video.title = lesson.title;

                videoContainer.appendChild(video);
                lessonCard.appendChild(videoContainer);

            }

            // Mark lesson as completed
            const completeButton = document.createElement("button");
            completeButton.textContent = "Mark as Completed";

            completeButton.addEventListener("click", async function() {

                try {

                    completeButton.disabled = true;
                    completeButton.textContent = "Updating...";

                    const response = await fetch(
                        `${API_URL}/progress/complete/${lesson._id}`,
                        {
                            method: "POST",
                            headers
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message || "Could not update progress");
                    }

                    completeButton.textContent = "Completed!";

                    await loadCourseProgress(courseId, headers);

                } catch (error) {

                    alert(error.message);

                    completeButton.disabled = false;
                    completeButton.textContent = "Mark as Completed";

                }
            });

            lessonCard.appendChild(completeButton);

            lessonContainer.appendChild(lessonCard);

        });

    } catch (error) {

        console.error("Course learning error:", error);

        message.textContent = error.message;

        lessonContainer.textContent =
            "Unable to load course lessons.";

    }
}


// =====================================
// LOAD COURSE PROGRESS
// =====================================

async function loadCourseProgress(courseId, headers) {

    try {

        const response = await fetch(
            `${API_URL}/progress/${courseId}`,
            { headers }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load progress");
        }

        document.getElementById("progressPercentage").textContent =
            `${data.completionPercentage}%`;

        document.getElementById("progressDetails").textContent =
            `${data.completedLessons} of ${data.totalLessons} lessons completed.`;

    } catch (error) {

        console.error("Progress error:", error);

        document.getElementById("progressDetails").textContent =
            "Unable to load progress.";

    }
}


// =====================================
// CONVERT YOUTUBE LINKS TO EMBED LINKS
// =====================================

function getEmbedUrl(url) {

    try {

        const videoUrl = new URL(url);

        let videoId = "";

        if (videoUrl.hostname === "youtu.be" ||
            videoUrl.hostname === "www.youtu.be") {

            videoId = videoUrl.pathname.substring(1);

        } else if (
            videoUrl.hostname === "youtube.com" ||
            videoUrl.hostname === "www.youtube.com" ||
            videoUrl.hostname === "m.youtube.com" ||
            videoUrl.hostname === "youtube-nocookie.com" ||
            videoUrl.hostname === "www.youtube-nocookie.com"
        ) {

            if (videoUrl.pathname === "/watch") {

                videoId = videoUrl.searchParams.get("v");

            } else if (
                videoUrl.pathname.startsWith("/embed/") ||
                videoUrl.pathname.startsWith("/shorts/")
            ) {

                videoId = videoUrl.pathname.split("/")[2];

            }

        }

        if (videoId) {

            return `https://www.youtube.com/embed/${videoId}`;

        }

        return url;

    } catch (error) {

        return url;

    }
}


// =====================================
// LOGOUT
// =====================================

function logout() {

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("currentUser");

    window.location.href = "login.html";

}


