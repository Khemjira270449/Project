const BASE_URL = 'http://localhost:5000'

const validateData = (userData) => {
    let errors = []
    if (!userData.email)    errors.push('กรุณากรอกอีเมล')
    if (!userData.password) errors.push('กรุณากรอกรหัสผ่าน')
    return errors
}

const submitData = async () => {
    let emailDOM    = document.querySelector('input[name=email]')  // ✅ แก้ emil
    let passwordDOM = document.querySelector('input[name=password]')
    let messageDOM  = document.getElementById('message')

    try {
        const userData = {
            email:    emailDOM.value,    // ✅ เพิ่ม emailDOM
            password: passwordDOM.value,
        }

        const errors = validateData(userData)
        if (errors.length > 0) {
            throw { message: 'กรอกข้อมูลไม่ครบ!', errors: errors }
        }

        // ✅ แก้ /users → /login
        const response = await axios.post(`${BASE_URL}/login`, userData)
        const user = response.data.user

        // ✅ เก็บ user ไว้ใช้หน้าอื่น แล้ว redirect
        localStorage.setItem('user', JSON.stringify(user))
        window.location.href = 'courses.html'

    } catch (error) {
        // ✅ แก้ลำดับ — เช็ค response ก่อน
        if (error.response) {
            error.message = error.response.data.message
            error.errors  = error.response.data.errors
        }

        let html = `<div>${error.message}</div>`
        if (error.errors && error.errors.length > 0) {  // ✅ แก้ erroe
            html += '<ul>'                               // ✅ แก้ </url>
            error.errors.forEach(e => { html += `<li>${e}</li>` })
            html += '</ul>'
        }

        messageDOM.innerHTML = html
        messageDOM.className = 'message danger'
    }
}