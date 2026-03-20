const submitData = async () => {

    // ================= DOM ELEMENTS =================
    const emailDOM    = document.querySelector('input[name=email]')
    const passwordDOM = document.querySelector('input[name=password]')
    const messageDOM  = document.getElementById('message')


    // ================= RESET =================
    emailDOM.style.border    = ''
    passwordDOM.style.border = ''
    emailDOM.classList.remove('error')
    passwordDOM.classList.remove('error')


    try {

        // ================= รวบค่าจาก Form =================
        const userData = {
            email    : emailDOM.value.trim(),
            password : passwordDOM.value.trim(),
        }


        // ================= VALIDATE =================
        const errors = []

        // เช็คอีเมล
        if (!userData.email) {
            errors.push('กรุณากรอกอีเมล')
            emailDOM.classList.add('error')
        }

        // เช็ครหัสผ่าน
        if (!userData.password) {
            errors.push('กรุณากรอกรหัสผ่าน')
            passwordDOM.classList.add('error')
        } else if (userData.password.length < 8) {
            errors.push('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
            passwordDOM.classList.add('error')
        }

        // หยุดทันทีถ้ามี error (ไม่ยิง API)
        if (errors.length > 0) {
            showMessage(messageDOM, '⚠️ กรุณากรอกข้อมูลให้ครบ', errors)
            return
        }


        // ================= CALL API =================
        const response = await axios.post(`${BASE_URL}/login`, userData)
        const user     = response.data.user

        localStorage.setItem('user', JSON.stringify(user))

        // ไปหน้า courses เมื่อ login สำเร็จ
        window.location.href = 'courses.html'


    } catch (error) {

        // ================= ERROR HANDLER =================
        let message = 'เกิดข้อผิดพลาด'
        let errors  = []

        if (error.response) {
            message = error.response.data.message || 'เข้าสู่ระบบไม่สำเร็จ'
            errors  = error.response.data.errors  || []

            if (error.response.status === 401) {
                message = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
            }
        } else {
            message = error.message
            errors  = error.errors || []
        }

        showMessage(messageDOM, message, errors)
    }
}


// ================= HELPER =================
// สร้าง HTML แจ้งเตือนแล้วแสดงใน messageDOM
const showMessage = (messageDOM, title, errors = []) => {
    let html = `<div>${title}</div>`

    if (errors.length > 0) {
        html += '<ul>'
        errors.forEach(e => { html += `<li>${e}</li>` })
        html += '</ul>'
    }

    messageDOM.innerHTML  = html
    messageDOM.className  = 'message danger'
}