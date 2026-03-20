let player;
let current = 0;
let watchInterval;
let progress = 0;

// ตัวอย่างบทเรียน
const lessons = [
    { title: "HTML", content: "พื้นฐาน HTML", video: "https://www.youtube.com/embed/7MeQxBqchNU" },
    { title: "CSS", content: "พื้นฐาน CSS", video: "https://www.youtube.com/embed/ZvpEXS015nk" },
    { title: "JavaScript", content: "พื้นฐาน JS", video: "https://www.youtube.com/embed/CtTuoHDXYPw" }
];

// โหลดบทเรียนที่เรียนจบแล้วจาก localStorage
let completed = JSON.parse(localStorage.getItem("completed")) || [];

// เริ่มระบบ
function init() {
    renderLessons();
    showLesson();
    checkUnlock();
}

// แสดง sidebar
function renderLessons() {
    const list = document.getElementById("lessonList");
    list.innerHTML = "";

    lessons.forEach((l, i) => {
        const div = document.createElement("div");

        if (i > 0 && !completed.includes(i - 1)) {
            // ล็อกบทถัดไป
            div.innerText = "🔒 " + l.title;
            div.style.opacity = 0.5;
            div.style.cursor = "not-allowed";
        } else {
            div.innerText = (i + 1) + ". " + l.title;
            div.onclick = () => {
                current = i;
                showLesson();
            };
        }

        if (i === current) div.classList.add("active");

        list.appendChild(div);
    });
}

// แสดงบทเรียนปัจจุบัน
function showLesson() {
    const l = lessons[current];
    document.getElementById("title").innerText = l.title;
    document.getElementById("contentText").innerText = l.content;

    progress = 0;
    updateProgressUI(0);

    const videoId = extractVideoId(l.video);
    loadPlayer(videoId);
}

// แปลง URL เป็น videoId
function extractVideoId(url) {
    if (url.includes("embed/")) return url.split("embed/")[1].split("?")[0];
    if (url.includes("watch?v=")) return url.split("v=")[1].split("&")[0];
    return url;
}

// โหลด YouTube Player
function loadPlayer(videoId) {
    if (player) {
        player.loadVideoById(videoId);
    } else {
        player = new YT.Player('video', {
            height: '450',
            width: '100%',
            videoId: videoId,
            events: {
                'onReady': startTracking,
                'onStateChange': onPlayerStateChange
            }
        });
    }
}

// ติดตามเวลาที่ดู
function startTracking() {
    clearInterval(watchInterval);

    watchInterval = setInterval(() => {
        if (!player || !player.getDuration) return;

        const duration = player.getDuration();
        const currentTime = player.getCurrentTime();

        if (duration > 0) {
            progress = (currentTime / duration) * 100;
            updateProgressUI(progress);

            if (progress >= 80) markComplete(current);
        }
    }, 1000);
}

// อัปเดต Progress bar
function updateProgressUI(percent) {
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressText").innerText = "ความคืบหน้า " + Math.floor(percent) + "%";
}

// mark ว่าเรียนบทนี้จบ
function markComplete(index) {
    if (!completed.includes(index)) {
        completed.push(index);
        localStorage.setItem("completed", JSON.stringify(completed));
    }
    checkUnlock();
}

// ตรวจสอบบทเรียนที่ปลดล็อก + ครบทุกบท
function checkUnlock() {
    renderLessons();
    if (completed.length === lessons.length) {
        document.getElementById("completeBox").style.display = "block";
    }
}

// ตรวจสอบเมื่อ video state change
function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.ENDED) {
        markComplete(current);
    }
}

// ปุ่มไปทำ quiz
function goQuiz() {
    window.location.href = "quiz.html";
}

// เริ่มระบบ
init();