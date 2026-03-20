const BASE_URL = 'http://localhost:5000'
const API_URL  = `${BASE_URL}/courses`

function loadCourses() {
    fetch(API_URL)
        .then(res => res.json())
        .then(data => {
            let html = ''
            data.forEach(c => {
                html += `
                <tr>
                    <td>${c.courses_id}</td>
                    <td>${c.title_courses}</td>
                    <td>${c.description}</td>
                    <td>${c.courses_code}</td>
                    <td>
                        <button onclick='editCourse(${JSON.stringify(c)})'>แก้ไข</button>
                        <button onclick='deleteCourse(${c.courses_id})'>ลบ</button>
                        <!-- ✅ ลิงก์ไปหน้า lesson -->
                        <button onclick="window.location.href='lesson.html?courses_id=${c.courses_id}'">📖 Lessons</button>
                    </td>
                </tr>`
            })
            document.getElementById('courseTable').innerHTML = html
        })
}

document.getElementById('courseForm').addEventListener('submit', function(e) {
    e.preventDefault()
    const id = document.getElementById('courses_id').value
    const data = {
        title_courses: document.getElementById('title_courses').value,
        description:   document.getElementById('description').value,
        users_id:      document.getElementById('users_id').value,
        courses_code:  document.getElementById('courses_code').value
    }

    // ✅ แก้ PUT ให้ใส่ id ใน URL
    const url    = id ? `${API_URL}/${id}` : API_URL
    const method = id ? 'PUT' : 'POST'

    fetch(url, {
        method:  method,
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(data)
    })
    .then(res => res.json())
    .then(() => {
        loadCourses()
        document.getElementById('courseForm').reset()
    })
})

function editCourse(c) {
    document.getElementById('courses_id').value    = c.courses_id
    document.getElementById('title_courses').value = c.title_courses
    document.getElementById('description').value   = c.description
    document.getElementById('users_id').value      = c.users_id
    document.getElementById('courses_code').value  = c.courses_code
}

function deleteCourse(id) {
    if (confirm('ยืนยันการลบ?')) {
        fetch(`${API_URL}/${id}`, { method: 'DELETE' })  // ✅ แก้ ?id= → /id
            .then(res => res.json())
            .then(() => loadCourses())
    }
}

loadCourses()