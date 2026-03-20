/* ================== CONFIG ================== */
const BASE_URL = 'http://localhost:5000'


/* ================== VALIDATION ================== */
const validateData = (userData) => {
    let errors = []

    if (!userData.title)            errors.push('กรุณาเลือกคำนำหน้า')
    if (!userData.first_name)       errors.push('กรุณากรอกชื่อ')
    if (!userData.last_name)        errors.push('กรุณากรอกนามสกุล')
    if (!userData.date_of_birth)    errors.push('กรุณาเลือกวันเกิด')
    if (!userData.email)            errors.push('กรุณากรอกอีเมล')
    if (!userData.password)         errors.push('กรุณากรอกรหัสผ่าน')
    if (!userData.role)             errors.push('กรุณาเลือกบทบาท')
    if (!userData.education_level)  errors.push('กรุณาเลือกระดับการศึกษา')
    if (!userData.province)         errors.push('กรุณาเลือกจังหวัด')

    return errors
}


/* ================== SUBMIT ================== */
const submitData = async () => {

    /* ---------- GET DOM ---------- */
    let titleDOM           = document.querySelector('select[name="title"]')
    let firstNameDOM       = document.querySelector('input[name="first_name"]')
    let lastNameDOM        = document.querySelector('input[name="last_name"]')
    let date_of_birthDOM   = document.querySelector('input[name="date_of_birth"]')
    let emailDOM           = document.querySelector('input[name="email"]')
    let passwordDOM        = document.querySelector('input[name="password"]')
    let roleDOM            = document.querySelector('select[name="role"]')
    let education_levelDOM = document.querySelector('select[name="education_level"]')
    let provinceDOM = document.querySelector('input[name="province"]')

    let messageDOM = document.getElementById('message')


    try {
        /* ---------- PREPARE DATA ---------- */
        const userData = {
            title:           titleDOM.value,
            first_name:      firstNameDOM.value,
            last_name:       lastNameDOM.value,
            date_of_birth:   date_of_birthDOM.value,
            email:           emailDOM.value,
            password:        passwordDOM.value,
            role:            roleDOM.value,
            education_level: education_levelDOM.value,
            province:        provinceDOM.value
        }

        console.log('submit data', userData)


        /* ---------- VALIDATE ---------- */
        const errors = validateData(userData)

        if (errors.length > 0) {
            throw {
                message: 'กรุณากรอกข้อมมูลให้ครบ!',
                errors: errors
            }
        }


        /* ---------- API CALL ---------- */
        const response = await axios.post(`${BASE_URL}/users`, userData)
        console.log('response', response.data)


        /* ---------- SUCCESS ---------- */
        messageDOM.innerHTML = 'สมัครสมาชิกสำเร็จ! กำลังไปหน้าเข้าสู่ระบบ..........'
        messageDOM.className = 'message success'

        // reset form
        document.getElementById('registerForm').reset()

        // redirect หลัง 2 วิ
        setTimeout(() => {
            window.location.href = 'login.html'
        }, 2000)


    } catch (error) {
        console.log('error', error)

        let message = 'เกิดข้อผิดพลาด'
        let errors = []

        /* ---------- HANDLE ERROR ---------- */
        if (error.response) {
            message = error.response.data.message
            errors = error.response.data.errors || []
        } else if (error.message) {
            message = error.message
        }

        /* ---------- SHOW ERROR ---------- */
        let html = `<div>${message}</div>`

        if (errors.length > 0) {
            html += '<ul>'
            errors.forEach(e => {
                html += `<li>${e}</li>`
            })
            html += '</ul>'
        }

        messageDOM.innerHTML = html
        messageDOM.className = 'message danger'
    }
}