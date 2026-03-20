/* ============================================
   🔀 NAVIGATION
   ============================================ */

function goToRegister() {
    window.location.href = "signin.html";
}

function goToLogin() {
    window.location.href = "login.html";
}


/* ============================================
   🔓 LOGOUT
   ============================================ */

function logout() {
    localStorage.removeItem("user");
    location.reload();
}