const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const fileInput = document.getElementById('fileInput');
const startBtn = document.getElementById('startBtn');
const scoreDisplay = document.getElementById('score');
const statusMsg = document.getElementById('status-msg');
const modal = document.getElementById('resultModal');
const finalScoreDisplay = document.getElementById('finalScoreDisplay');
const closeModalBtn = document.getElementById('closeModalBtn');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let originalWords = []; // เก็บคำต้นฉบับไว้เริ่มใหม่
let currentWords = [];
let fallingWords = [];
let score = 0;
let gameActive = false;

// Web Speech API
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.lang = 'th-TH';
recognition.continuous = true;

fileInput.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = (event) => {
        originalWords = event.target.result.split(/\r?\n/).filter(w => w.trim() !== "");
        startBtn.disabled = false;
        statusMsg.innerText = "ไฟล์พร้อมแล้ว! กดเริ่มเล่นได้เลย";
    };
    reader.readAsText(e.target.files[0]);
});

function createWord() {
    if (currentWords.length === 0) return;
    const randomIndex = Math.floor(Math.random() * currentWords.length);
    const text = currentWords.splice(randomIndex, 1)[0];
    
    fallingWords.push({
        text,
        x: Math.random() * (canvas.width - 400) + 200, 
        y: -100,
        // --- ปรับตรงนี้ให้ช้าลง ---
        // เดิม 1.2 + ... ลองปรับเป็น 0.5 ถึง 0.8
        speed: 0.5 + Math.random() * 0.5, 
        color: "#FFFFFF"
    });
}

recognition.onresult = (event) => {
    const spokenText = event.results[event.results.length - 1][0].transcript.trim();
    statusMsg.innerText = `คุณพูดว่า: ${spokenText}`;

    const wordIndex = fallingWords.findIndex(w => w.text === spokenText);
    if (wordIndex !== -1) {
        fallingWords.splice(wordIndex, 1);
        score++;
        scoreDisplay.innerText = score;
        playBeep();
    }
};

function playBeep() {
    const audioCtx = new (AudioContext || webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = 1000;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.1);
    osc.stop(audioCtx.currentTime + 0.1);
}

function gameLoop() {
    if (!gameActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    fallingWords.forEach((word, index) => {
        word.y += word.speed;
        
        ctx.font = "bold 45px 'Kanit', sans-serif";
        ctx.fillStyle = "white";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.fillText(word.text, word.x, word.y);

        if (word.y > canvas.height) {
            fallingWords.splice(index, 1);
        }
    });

    if (currentWords.length === 0 && fallingWords.length === 0) {
        showResult();
    } else {
        requestAnimationFrame(gameLoop);
    }
}

function showResult() {
    gameActive = false;
    recognition.stop();
    finalScoreDisplay.innerText = score;
    modal.style.display = "block";
}

startBtn.addEventListener('click', () => {
    score = 0;
    scoreDisplay.innerText = score;
    currentWords = [...originalWords];
    fallingWords = [];
    gameActive = true;
    modal.style.display = "none";
    
    try { recognition.start(); } catch(e) {}

    const interval = setInterval(() => {
        if (currentWords.length > 0 && gameActive) createWord();
        else clearInterval(interval);
    }, 2500);

    gameLoop();
});

closeModalBtn.onclick = () => modal.style.display = "none";
// ... (โค้ดส่วนเดิมข้างบนคงไว้) ...

function createWord() {
    if (currentWords.length === 0) return;
    const randomIndex = Math.floor(Math.random() * currentWords.length);
    const text = currentWords.splice(randomIndex, 1)[0];
    
    fallingWords.push({
        text,
        x: Math.random() * (canvas.width - 400) + 200, 
        y: -100,
        speed: 0.2, 
        color: "#FFFFFF"
    });
}

function gameLoop() {
    if (!gameActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    fallingWords.forEach((word, index) => {
        word.y += word.speed;
        
        // --- ส่วนที่ปรับขนาดและสไตล์คำศัพท์ ---
        ctx.font = "bold 80px 'Kanit', 'Tahoma', sans-serif"; // ขยายเป็น 80px
        ctx.textAlign = "center"; // จัดวางกึ่งกลางจุด X
        
        // วาดเงา/เส้นขอบให้ตัวอักษรดูมีมิติ
        ctx.shadowBlur = 20;
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        
        // วาดเส้นขอบสีน้ำเงินเข้มรอบตัวอักษร (เพื่อให้ตัดกับพื้นหลังฟ้า)
        ctx.strokeStyle = "#1a2a6c";
        ctx.lineWidth = 8;
        ctx.strokeText(word.text, word.x, word.y);
        
        // วาดตัวอักษรสีขาว
        ctx.fillStyle = "white";
        ctx.fillText(word.text, word.x, word.y);
        // ----------------------------------

        if (word.y > canvas.height + 100) {
            fallingWords.splice(index, 1);
        }
    });

    if (currentWords.length === 0 && fallingWords.length === 0) {
        showResult();
    } else {
        requestAnimationFrame(gameLoop);
    }
}

startBtn.addEventListener('click', () => {
    score = 0;
    scoreDisplay.innerText = score;
    currentWords = [...originalWords];
    fallingWords = [];
    gameActive = true;
    modal.style.display = "none";
    
    // รีเซ็ต Particle ถ้ามี
    if (typeof particles !== 'undefined') particles = [];
    
    try { recognition.start(); } catch(e) { console.log("กำลังรอฟังเสียง..."); }

    // ปล่อยคำแรกทันทีที่กดปุ่ม
    createWord();

    // ปรับเวลาปล่อยคำถัดไปทุกๆ 20 วินาที (20000ms)
    const interval = setInterval(() => {
        if (currentWords.length > 0 && gameActive) {
            createWord();
        } else {
            clearInterval(interval);
        }
    }, 20000); // 20 วินาที

    gameLoop();
});