
// =====================================
// PATHSHALA INSTRUCTOR DASHBOARD
// =====================================

const instructorToken = sessionStorage.getItem("token");

const instructorHeaders = {
    "Authorization": `Bearer ${instructorToken}`,
    "Content-Type": "application/json"
};

let currentInstructorId = null;


// =====================================
// CHECK INSTRUCTOR LOGIN
// =====================================

if (!instructorToken) {
    window.location.href = "login.html";
} else {
    loadInstructorDashboard();
}


// =====================================
// LOAD INSTRUCTOR DASHBOARD
// =====================================

async function loadInstructorDashboard() {
    try {
        const response = await fetch(
            `${API_URL}/users/profile`,
            { headers: instructorHeaders }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load profile");
        }

        const instructor = data.user;

        if (instructor.role !== "instructor") {
            alert("Access denied. Instructors only.");
            window.location.href = "student-dashboard.html";
            return;
        }

        currentInstructorId = instructor._id;

        document.getElementById("instructorWelcome").textContent =
            `Welcome, ${instructor.name}!`;

        document.getElementById("instructorName").textContent =
            `Name: ${instructor.name}`;

        document.getElementById("instructorEmail").textContent =
            `Email: ${instructor.email}`;

        document.getElementById("instructorRole").textContent =
            `Role: ${instructor.role}`;

        await loadInstructorCourses(currentInstructorId);

    } catch (error) {
        console.error("Dashboard error:", error);
        alert(error.message);
    }
}


// =====================================
// LOAD INSTRUCTOR COURSES
// =====================================

async function loadInstructorCourses(instructorId) {
    const container = document.getElementById("instructorCourses");

    try {
        const response = await fetch(`${API_URL}/courses`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load courses");
        }

        const allCourses = data.courses || [];

        const myCourses = allCourses.filter(course => {
            const courseInstructor = course.instructor;

            const courseInstructorId =
                typeof courseInstructor === "object"
                    ? courseInstructor?._id
                    : courseInstructor;

            return String(courseInstructorId) === String(instructorId);
        });

        container.innerHTML = "";

        document.getElementById("totalCourses").textContent =
            myCourses.length;

        const lessonCourse = document.getElementById("lessonCourse");
        const studentCourse = document.getElementById("studentCourse");
        const manageLessonCourse =
            document.getElementById("manageLessonCourse");

        lessonCourse.innerHTML =
            '<option value="">Select a course</option>';

        studentCourse.innerHTML =
            '<option value="">Select a course</option>';

        manageLessonCourse.innerHTML =
            '<option value="">Select a course</option>';

        if (myCourses.length === 0) {
            container.textContent =
                "You have not created any courses yet.";
            return;
        }

        myCourses.forEach(course => {
            const card = document.createElement("div");
            card.className = "course-card";

            const title = document.createElement("h3");
            title.textContent = course.title;

            const description = document.createElement("p");
            description.textContent = course.description;

            const category = document.createElement("p");
            category.textContent = `Category: ${course.category}`;

            const price = document.createElement("p");
            price.textContent =
                course.price === 0 ? "Free" : `Price: ${course.price}`;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit Course";
            editButton.addEventListener("click", () => editCourse(course));

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Course";
            deleteButton.addEventListener("click", () => {
                deleteCourse(course._id, instructorId);
            });

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(category);
            card.appendChild(price);
            card.appendChild(editButton);
            card.appendChild(deleteButton);

            container.appendChild(card);

            // Fill all course dropdowns
            [lessonCourse, studentCourse, manageLessonCourse].forEach(select => {
                const option = document.createElement("option");
                option.value = course._id;
                option.textContent = course.title;
                select.appendChild(option);
            });
        });

    } catch (error) {
        console.error("Course loading error:", error);
        container.textContent = "Unable to load courses: " + error.message;
    }
}


// =====================================
// EDIT COURSE
// =====================================

async function editCourse(course) {
    const title = prompt("New course title:", course.title);
    if (title === null) return;

    const description = prompt(
        "New course description:",
        course.description
    );
    if (description === null) return;

    const category = prompt("New category:", course.category);
    if (category === null) return;

    const priceInput = prompt("New price:", course.price);
    if (priceInput === null) return;

    const price = Number(priceInput);

    if (
        !title.trim() ||
        !description.trim() ||
        !category.trim() ||
        priceInput.trim() === "" ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        alert("Please enter valid course information.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/courses/${course._id}`, {
            method: "PUT",
            headers: instructorHeaders,
            body: JSON.stringify({
                title: title.trim(),
                description: description.trim(),
                category: category.trim(),
                price
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Course update failed");
        }

        alert("Course updated successfully!");
        await loadInstructorCourses(currentInstructorId);

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}


// =====================================
// DELETE COURSE
// =====================================

async function deleteCourse(courseId, instructorId) {
    if (!confirm("Are you sure you want to delete this course?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/courses/${courseId}`, {
            method: "DELETE",
            headers: instructorHeaders
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Course deletion failed");
        }

        alert("Course deleted successfully!");

        await loadInstructorCourses(instructorId);

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}


// =====================================
// CREATE NEW COURSE
// =====================================

document.getElementById("createCourseForm")
.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("courseTitle").value.trim();
    const description =
        document.getElementById("courseDescription").value.trim();
    const category =
        document.getElementById("courseCategory").value.trim();
    const price = Number(document.getElementById("coursePrice").value);

    const message = document.getElementById("courseMessage");

    try {
        message.textContent = "Creating course...";

        const response = await fetch(`${API_URL}/courses`, {
            method: "POST",
            headers: instructorHeaders,
            body: JSON.stringify({
                title,
                description,
                category,
                price
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Course creation failed");
        }

        message.textContent = "Course created successfully!";

        this.reset();
        document.getElementById("coursePrice").value = 0;

        await loadInstructorCourses(currentInstructorId);

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
});


// =====================================
// ADD LESSON
// =====================================

document.getElementById("createLessonForm")
.addEventListener("submit", async function(event) {
    event.preventDefault();

    const courseId = document.getElementById("lessonCourse").value;
    const title = document.getElementById("lessonTitle").value.trim();
    const description =
        document.getElementById("lessonDescription").value.trim();
    const videoUrl = document.getElementById("lessonVideo").value.trim();
    const order = Number(document.getElementById("lessonOrder").value);

    const message = document.getElementById("lessonMessage");

    if (!courseId) {
        message.textContent = "Please select a course.";
        return;
    }

    try {
        message.textContent = "Adding lesson...";

        const response = await fetch(`${API_URL}/lessons/${courseId}`, {
            method: "POST",
            headers: instructorHeaders,
            body: JSON.stringify({
                title,
                description,
                videoUrl,
                order
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Lesson creation failed");
        }

        message.textContent = "Lesson added successfully!";

        this.reset();

        // Refresh lesson list if the same course is selected
        if (
            document.getElementById("manageLessonCourse").value === courseId
        ) {
            await loadCourseLessons(courseId);
        }

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
});


// =====================================
// LOAD COURSE LESSONS
// =====================================

const manageLessonCourse =
    document.getElementById("manageLessonCourse");

manageLessonCourse.addEventListener("change", function() {
    const courseId = this.value;

    if (courseId) {
        loadCourseLessons(courseId);
    } else {
        document.getElementById("manageLessonsContainer").textContent =
            "Select a course to manage its lessons.";
    }
});


async function loadCourseLessons(courseId) {
    const container =
        document.getElementById("manageLessonsContainer");

    try {
        container.textContent = "Loading lessons...";

        const response = await fetch(`${API_URL}/lessons/${courseId}`, {
            headers: instructorHeaders
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load lessons");
        }

        const lessons = data.lessons || [];

        container.innerHTML = "";

        if (lessons.length === 0) {
            container.textContent =
                "No lessons have been added to this course yet.";
            return;
        }

        lessons.forEach(lesson => {
            const card = document.createElement("div");
            card.className = "course-card";

            const title = document.createElement("h3");
            title.textContent = lesson.title;

            const description = document.createElement("p");
            description.textContent =
                lesson.description || "No description available.";

            const order = document.createElement("p");
            order.textContent = `Lesson order: ${lesson.order}`;

            const video = document.createElement("p");
            video.textContent = lesson.videoUrl
                ? "Video: Added"
                : "Video: Not provided";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit Lesson";
            editButton.addEventListener("click", () => {
                editLesson(lesson, courseId);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Lesson";
            deleteButton.addEventListener("click", () => {
                deleteLesson(lesson._id, courseId);
            });

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(order);
            card.appendChild(video);
            card.appendChild(editButton);
            card.appendChild(deleteButton);

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Lesson loading error:", error);
        container.textContent = "Unable to load lessons: " + error.message;
    }
}


// =====================================
// EDIT LESSON
// =====================================

async function editLesson(lesson, courseId) {
    const title = prompt("New lesson title:", lesson.title);
    if (title === null) return;

    const description = prompt(
        "New lesson description:",
        lesson.description || ""
    );
    if (description === null) return;

    const videoUrl = prompt(
        "New video URL:",
        lesson.videoUrl || ""
    );
    if (videoUrl === null) return;

    const orderInput = prompt(
        "New lesson order:",
        lesson.order
    );
    if (orderInput === null) return;

    const order = Number(orderInput);

    if (
        !title.trim() ||
        !Number.isInteger(order) ||
        order < 1
    ) {
        alert("Please enter a valid title and lesson order.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/lessons/${lesson._id}`, {
            method: "PUT",
            headers: instructorHeaders,
            body: JSON.stringify({
                title: title.trim(),
                description: description.trim(),
                videoUrl: videoUrl.trim(),
                order
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Lesson update failed");
        }

        alert("Lesson updated successfully!");

        await loadCourseLessons(courseId);

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}


// =====================================
// DELETE LESSON
// =====================================

async function deleteLesson(lessonId, courseId) {
    if (!confirm("Are you sure you want to delete this lesson?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/lessons/${lessonId}`, {
            method: "DELETE",
            headers: instructorHeaders
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Lesson deletion failed");
        }

        alert("Lesson deleted successfully!");

        await loadCourseLessons(courseId);

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}


// =====================================
// VIEW ENROLLED STUDENTS
// =====================================

document.getElementById("studentCourse")
.addEventListener("change", async function() {
    const courseId = this.value;
    const container = document.getElementById("enrolledStudents");

    if (!courseId) {
        container.textContent = "Select a course to view its students.";
        return;
    }

    try {
        container.textContent = "Loading enrolled students...";

        const response = await fetch(
            `${API_URL}/enrollments/course/${courseId}/students`,
            { headers: instructorHeaders }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load students");
        }

        const students = data.students || [];

        container.innerHTML = "";

        if (students.length === 0) {
            container.textContent =
                "No students have enrolled in this course yet.";
            return;
        }

        students.forEach(student => {
            const card = document.createElement("div");
            card.className = "course-card";

            const name = document.createElement("h4");
            name.textContent = student.name;

            const email = document.createElement("p");
            email.textContent = student.email;

            card.appendChild(name);
            card.appendChild(email);

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Student loading error:", error);
        container.textContent = error.message;
    }
});

