let player;
let current = 0;
let watchInterval;
let progress = 0;
let lessonIdsFromDb = [];

/* ============================================
   📌 PARAMS & USER
   ============================================ */
const params           = new URLSearchParams(window.location.search);
const courseKey        = params.get('course');
const coursesIdFromUrl = params.get('courses_id');

const reverseMap = { '1': 'web', '2': 'java', '7': 'uiux' };
const courseKeyResolved = courseKey || reverseMap[coursesIdFromUrl] || 'web';

const courseIdMap = { 'web': 1, 'java': 2, 'uiux': 7 };
const courses_id  = courseIdMap[courseKeyResolved] || 1;

const userData = JSON.parse(localStorage.getItem('user'));
const users_id = userData?.users_id;

if (!userData || !users_id) {
    alert('กรุณา Login ก่อน');
    window.location.href = 'login.html';
}

/* ============================================
   📚 LESSON DATA
   ============================================ */
const allLessons = {
    'web': [
        { title: "HTML",       content: "พื้นฐาน HTML", video: "https://www.youtube.com/embed/7MeQxBqchNU" },
        { title: "CSS",        content: "พื้นฐาน CSS",  video: "https://www.youtube.com/embed/ZvpEXS015nk" },
        { title: "JavaScript", content: "พื้นฐาน JS",   video: "https://www.youtube.com/embed/CtTuoHDXYPw" }
    ],
    'java': [
        { title: "Java [Phase1]", content: "พื้นฐาน Java", video: "https://www.youtube.com/embed/AuEetL9SepE" },
        { title: "Java [Phase2]", content: "พื้นฐาน Java", video: "https://www.youtube.com/embed/AOZNmiUhduM" },
        { title: "Java [Phase3]", content: "พื้นฐาน Java", video: "https://www.youtube.com/embed/xlvaTOOUn1M" }
    ],
    'uiux': [
        { title: "UI/UX [Phase1]", content: "พื้นฐาน UI/UX", video: "https://www.youtube.com/embed/7JOVmBl6luI" },
        { title: "UI/UX [Phase2]", content: "พื้นฐาน UI/UX", video: "https://www.youtube.com/embed/IPxQsWjxT6U" },
        { title: "UI/UX [Phase3]", content: "พื้นฐาน UI/UX", video: "https://www.youtube.com/embed/NQm9VhC0vW8" }
    ]
};

const lessons   = allLessons[courseKeyResolved] || allLessons['web'];
let   completed = JSON.parse(localStorage.getItem("completed_" + courseKeyResolved)) || [];

/* ============================================
   💾 SAVE LESSONS TO DB — ดึง lesson_id จริงกลับมา
   ============================================ */
async function saveLessonsToDb() {
    const sentKey = 'lessonsSent_' + courseKeyResolved;

    /* ถ้าเคยส่งแล้ว ดึง lesson_id จาก DB โดยตรง */
    const res  = await fetch(`http://localhost:5000/lesson?courses_id=${courses_id}`);
    const data = await res.json();

    if (data.length === lessons.length) {
        /* มีครบแล้ว เอา id มาใช้เลย */
        lessonIdsFromDb = data
            .sort((a, b) => a.order_number - b.order_number)
            .map(l => l.lesson_id);
        return;
    }

    /* ยังไม่มี → สร้างใหม่แล้วเก็บ id */
    lessonIdsFromDb = [];
    for (let i = 0; i < lessons.length; i++) {
        const r = await fetch('http://localhost:5000/lesson', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                courses_id:   courses_id,
                title_lesson: lessons[i].title,
                content:      lessons[i].content,
                video_url:    lessons[i].video,
                order_number: i + 1
            })
        });
        const d = await r.json();
        lessonIdsFromDb.push(d.insertId);
    }
}

/* ============================================
   ✅ SAVE PROGRESS — ใช้ lesson_id จริง
   ============================================ */
async function saveProgressToDb(lessonIndex) {
    const lesson_id = lessonIdsFromDb[lessonIndex];
    if (!lesson_id) return;

    await fetch('http://localhost:5000/api/start-lessons', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ users_id, courses_id, lesson_id })
    });
}

/* ============================================
   ✅ SAVE ENROLLMENT — เช็คซ้ำก่อนส่ง
   ============================================ */
async function saveEnrollment() {
    await fetch('http://localhost:5000/enrollments', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ users_id, courses_id })
    });
}

/* ============================================
   🚀 INIT
   ============================================ */
async function init() {
    await saveLessonsToDb();
    await saveEnrollment();
    renderLessons();
    checkUnlock();
}

/* ============================================
   🖥️ UI FUNCTIONS
   ============================================ */
function renderLessons() {
    const list = document.getElementById("lessonList");
    list.innerHTML = "";

    lessons.forEach((l, i) => {
        const div = document.createElement("div");
        div.classList.add("lesson");

        if (i > 0 && !completed.includes(i - 1)) {
            div.innerText     = "🔒 " + l.title;
            div.style.opacity = 0.5;
            div.style.cursor  = "not-allowed";
        } else {
            div.innerText = (i + 1) + ". " + l.title;
            div.onclick   = () => { current = i; showLesson(); };
        }

        if (i === current) div.classList.add("active");
        list.appendChild(div);
    });
}

function showLesson() {
    const l = lessons[current];
    document.getElementById("title").innerText       = l.title;
    document.getElementById("contentText").innerText = l.content;
    progress = 0;
    updateProgressUI(0);
    loadPlayer(extractVideoId(l.video));
}

function extractVideoId(url) {
    if (url.includes("embed/"))   return url.split("embed/")[1].split("?")[0];
    if (url.includes("watch?v=")) return url.split("v=")[1].split("&")[0];
    return url;
}

function loadPlayer(videoId) {
    if (player) {
        player.loadVideoById(videoId);
    } else {
        player = new YT.Player('video', {
            height:  '450',
            width:   '100%',
            videoId: videoId,
            events: {
                'onReady':       startTracking,
                'onStateChange': onPlayerStateChange
            }
        });
    }
}

function startTracking() {
    clearInterval(watchInterval);
    watchInterval = setInterval(() => {
        if (!player || !player.getDuration) return;
        const duration    = player.getDuration();
        const currentTime = player.getCurrentTime();
        if (duration > 0) {
            progress = (currentTime / duration) * 100;
            updateProgressUI(progress);
            if (progress >= 80) markComplete(current);
        }
    }, 1000);
}

function updateProgressUI(percent) {
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressText").innerText  = "ความคืบหน้า " + Math.floor(percent) + "%";
}

function markComplete(index) {
    if (!completed.includes(index)) {
        completed.push(index);
        localStorage.setItem("completed_" + courseKeyResolved, JSON.stringify(completed));
        saveProgressToDb(index);
    }
    checkUnlock();
}

function checkUnlock() {
    renderLessons();
    if (completed.length === lessons.length) {
        document.getElementById("completeBox").style.display = "block";
    }
}

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.ENDED) {
        markComplete(current);
    }
}

function goQuiz() {
    window.location.href = "quiz.html";
}

/* ============================================
   🎬 YouTube API Ready
   ============================================ */
window.onYouTubeIframeAPIReady = async function() {
    await init();
    showLesson();
};