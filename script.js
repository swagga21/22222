/**
 * УСТАНОВКА ВРЕМЕНИ ПО МОСКВЕ (UTC+3)
 */
const targetDate = new Date("March 16, 2026 06:40:00 GMT+0300").getTime();

let timeOffset = 0;

async function syncTime() {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        const response = await fetch('https://worldtimeapi.org/api/timezone/Europe/Moscow', { signal: controller.signal });
        clearTimeout(timeoutId);
        const data = await response.json();
        const serverTime = new Date(data.datetime).getTime();
        const localTime = Date.now();
        timeOffset = serverTime - localTime; 
    } catch (err) {
        console.warn("Синхронизация не удалась, используем локальное время", err);
    }
}

function getNow() {
    return Date.now() + timeOffset;
}

function showRelease() {
    const preloader = document.getElementById('preloader');
    const timerCont = document.querySelector('.timer-container');
    const releaseBlock = document.getElementById('release-block');
    const bg = document.querySelector('.bg-mighty');
    const pulseAudio = document.getElementById('pulse-sound');
    
    if (preloader) preloader.style.display = 'none';
    if (timerCont) timerCont.style.display = 'none';
    
    if (releaseBlock) releaseBlock.classList.remove('hidden');
    if (bg) bg.classList.add('released');

    if (pulseAudio) {
        pulseAudio.pause();
        pulseAudio.currentTime = 0;
    }

    if (typeof confetti === 'function') {
        confetti({
            particleCount: 40,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ffffff', '#cccccc', '#777777'],
            disableForReducedMotion: true
        });
    }
}

function initLoader() {
    const now = getNow();
    if (targetDate - now <= 0) {
        showRelease();
        return; 
    }
    updateTimerState();
    const circle = document.querySelector('.progress-ring__circle');
    const circumference = 2 * Math.PI * 52;
    let progress = 0;
    const loadingInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 8) + 2;
        if (progress > 100) progress = 100;
        if (circle) circle.style.strokeDashoffset = circumference - (progress / 100) * circumference;
        if (progress === 100) {
            clearInterval(loadingInterval);
            setTimeout(() => {
                const loader = document.getElementById('preloader');
                if (loader) loader.classList.add('loaded');
                setTimeout(() => { startMainTimer(); }, 800);
            }, 500);
        }
    }, 40);
}

function updateTimerState() {
    const diff = targetDate - getNow();
    if (diff <= 0) {
        showRelease();
        return true; 
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minsEl = document.getElementById("minutes");
    const secsEl = document.getElementById("seconds");
    if (daysEl) daysEl.innerText = String(d).padStart(2, '0');
    if (hoursEl) hoursEl.innerText = String(h).padStart(2, '0');
    if (minsEl) minsEl.innerText = String(m).padStart(2, '0');
    if (secsEl) secsEl.innerText = String(s).padStart(2, '0');
    return false;
}

function startMainTimer() {
    if (updateTimerState()) return;
    const pulseAudio = document.getElementById('pulse-sound');
    const timer = setInterval(() => {
        const diff = targetDate - getNow();
        if (updateTimerState()) {
            clearInterval(timer);
        } else {
            if (diff <= 61000 && diff > 0) {
                if (pulseAudio && pulseAudio.paused) {
                    pulseAudio.play().catch(() => {}); 
                }
            }
        }
    }, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
    syncTime();
    initLoader();
});

const btn = document.querySelector(".btn");
let tapStage = 0;
if(btn){
    btn.addEventListener("click", function(e){
        if(window.innerWidth <= 768){
            if(tapStage === 0){
                e.preventDefault();
                btn.classList.add("mobile-glow");
                tapStage = 1;
                setTimeout(() => { tapStage = 0; btn.classList.remove("mobile-glow"); }, 3000);
            }
        }
    });
}