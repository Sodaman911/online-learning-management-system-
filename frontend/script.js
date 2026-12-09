
// STUDENT REGISTRATION

const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        const message = document.getElementById('message');

        if (password !== confirmPassword) {
            message.textContent = 'Passwords do not match!';
            return;
        }

        let users = JSON.parse(localStorage.getItem('users')) || [];

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            message.textContent = 'Email already registered!';
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        localStorage.setItem('users', JSON.stringify(users));

        message.textContent = 'Registration successful!';

        registerForm.reset();

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });
}


// STUDENT LOGIN

const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        const message = document.getElementById('loginMessage');

        let users = JSON.parse(localStorage.getItem('users')) || [];

        const user = users.find(
            user => user.email === email && user.password === password
        );

        if (user) {
            localStorage.setItem('currentUser', JSON.stringify({
                name: user.name,
                email: user.email
            }));

            message.textContent = 'Login successful!';

            setTimeout(() => {
                window.location.href = 'student-dashboard.html';
            }, 1000);

        } else {
            message.textContent = 'Invalid email or password!';
        }
    });
}

const studentName = document.getElementById('studentName');
const studentEmail = document.getElementById('studentEmail');

if (studentName && studentEmail) {
    const currentUser = JSON.parse(
        localStorage.getItem('currentUser')
    );

    if (!currentUser) {
        window.location.href = 'login.html';
    } else {
        studentName.textContent = 'Hello, ' + currentUser.name + '!';
        studentEmail.textContent = currentUser.email;
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// ===================================
// INSTRUCTOR COURSE MANAGEMENT
// ===================================

const courseForm = document.getElementById('courseForm');

if (courseForm) {
    const courseTitle = document.getElementById('courseTitle');
    const courseInstructor = document.getElementById('courseInstructor');
    const courseDescription = document.getElementById('courseDescription');
    const courseList = document.getElementById('adminCourseList');
    const formHeading = document.getElementById('formHeading');
    const submitCourse = document.getElementById('submitCourse');
    const courseId = document.getElementById('courseId');
    const cancelEdit = document.getElementById('cancelEdit');

    const currentUser = JSON.parse(
        localStorage.getItem('currentUser')
    );

    function getCourses() {
        return JSON.parse(
            localStorage.getItem('pathshalaCourses')
        ) || [];
    }

    function resetCourseForm() {
        courseForm.reset();
        courseId.value = '';
        formHeading.textContent = 'Add New Course';
        submitCourse.textContent = 'Add Course';
        cancelEdit.hidden = true;
    }

    function displayCourses() {
        courseList.innerHTML = '';

        const courses = getCourses();

        if (courses.length === 0) {
            courseList.textContent = 'No courses added yet.';
            return;
        }

        courses.forEach(function(course) {
            const card = document.createElement('div');
            card.className = 'course-card';

            const title = document.createElement('h3');
            title.textContent = course.title;

            const instructor = document.createElement('p');
            instructor.textContent = 'Instructor: ' + course.instructor;

            const description = document.createElement('p');
            description.textContent = course.description;

            card.append(title, instructor, description);

            if (currentUser && course.ownerEmail === currentUser.email) {

                const editButton = document.createElement('button');
                editButton.textContent = 'Edit';
                editButton.type = 'button';

                editButton.addEventListener('click', function() {
                    courseId.value = course.id;
                    courseTitle.value = course.title;
                    courseInstructor.value = course.instructor;
                    courseDescription.value = course.description;

                    formHeading.textContent = 'Edit Course';
                    submitCourse.textContent = 'Update Course';
                    cancelEdit.hidden = false;

                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                });

                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Delete';
                deleteButton.type = 'button';

                deleteButton.addEventListener('click', function() {
                    if (confirm('Are you sure you want to delete this course?')) {

                        const updatedCourses = getCourses().filter(
                            item => item.id !== course.id
                        );

                        localStorage.setItem(
                            'pathshalaCourses',
                            JSON.stringify(updatedCourses)
                        );

                        displayCourses();
                        resetCourseForm();
                    }
                });

                card.append(editButton, deleteButton);
            }

            courseList.appendChild(card);
        });
    }

    courseForm.addEventListener('submit', function(event) {
        event.preventDefault();

        if (!currentUser) {
            alert('Please log in first.');
            window.location.href = 'login.html';
            return;
        }

        const courses = getCourses();

        const courseData = {
            id: courseId.value || Date.now().toString(),
            title: courseTitle.value.trim(),
            instructor: courseInstructor.value.trim(),
            description: courseDescription.value.trim(),
            ownerEmail: currentUser.email
        };

        if (!courseData.title || !courseData.instructor || !courseData.description) {
            alert('Please fill in all fields.');
            return;
        }

        if (courseId.value) {
            const index = courses.findIndex(
                course =>
                    course.id === courseId.value &&
                    course.ownerEmail === currentUser.email
            );

            if (index === -1) {
                alert('You cannot edit this course.');
                return;
            }

            courses[index] = courseData;

        } else {
            courses.push(courseData);
        }

        localStorage.setItem(
            'pathshalaCourses',
            JSON.stringify(courses)
        );

        resetCourseForm();
        displayCourses();
    });

    cancelEdit.addEventListener('click', resetCourseForm);

    displayCourses();
}

// ===================================
// STUDENT COURSE ENROLLMENT
// ===================================

const availableCourses = document.getElementById('availableCourses');
const enrolledCourses = document.getElementById('enrolledCourses');

if (availableCourses && enrolledCourses) {

    const currentUser = JSON.parse(
        localStorage.getItem('currentUser')
    );

    function getAllCourses() {
        return JSON.parse(
            localStorage.getItem('pathshalaCourses')
        ) || [];
    }

    function getEnrollments() {
        return JSON.parse(
            localStorage.getItem('pathshalaEnrollments')
        ) || {};
    }

    function displayStudentCourses() {

        availableCourses.innerHTML = '';
        enrolledCourses.innerHTML = '';

        if (!currentUser) {
            availableCourses.textContent = 'Please log in to view courses.';
            enrolledCourses.textContent = 'Please log in to view your courses.';
            return;
        }

        const courses = getAllCourses();
        const enrollments = getEnrollments();

        const myCourses = getEnrollments()[currentUser.email] || [];

        courses.forEach(function(course) {

            const card = document.createElement('div');
            card.className = 'dashboard-card';

            const title = document.createElement('h3');
            title.textContent = course.title;

            const instructor = document.createElement('p');
            instructor.textContent = 'Instructor: ' + course.instructor;

            const description = document.createElement('p');
            description.textContent = course.description;

            card.append(title, instructor, description);

            if (myCourses.includes(course.id)) {

                const status = document.createElement('p');
                status.textContent = 'Already Enrolled';
                card.appendChild(status);

            } else {

                const enrollButton = document.createElement('button');
                enrollButton.textContent = 'Enroll Now';

                enrollButton.addEventListener('click', function() {

                    const updated = getEnrollments();
                    const studentCourses = updated[currentUser.email] || [];

                    if (!studentCourses.includes(course.id)) {
                        studentCourses.push(course.id);
                    }

                    updated[currentUser.email] = studentCourses;

                    localStorage.setItem(
                        'pathshalaEnrollments',
                        JSON.stringify(updated)
                    );

                    displayStudentCourses();
                });

                card.appendChild(enrollButton);
            }

            availableCourses.appendChild(card);
        });

        if (courses.length === 0) {
            availableCourses.textContent = 'No courses available yet.';
        }

        const enrolledList = courses.filter(
            course => myCourses.includes(course.id)
        );

        enrolledList.forEach(function(course) {

            const card = document.createElement('div');
            card.className = 'dashboard-card';

            const title = document.createElement('h3');
            title.textContent = course.title;

            const instructor = document.createElement('p');
            instructor.textContent = 'Instructor: ' + course.instructor;

            const removeButton = document.createElement('button');
            removeButton.textContent = 'Remove Course';

            removeButton.addEventListener('click', function() {

                const updated = getEnrollments();

                updated[currentUser.email] =
                    (updated[currentUser.email] || []).filter(
                        id => id !== course.id
                    );

                localStorage.setItem(
                    'pathshalaEnrollments',
                    JSON.stringify(updated)
                );

                displayStudentCourses();
            });

            card.append(title, instructor, removeButton);
            enrolledCourses.appendChild(card);
        });

        if (enrolledList.length === 0) {
            enrolledCourses.textContent = 'You have not enrolled in any courses yet.';
        }
    }

    displayStudentCourses();
}

