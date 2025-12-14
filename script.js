// script.js

// State Variables
let currentPlayer = "";
let currentScore = 0;
let currentQuestionIndex = 0;
let timerInterval;
let timeLeft = 20;
let currentMode = "";
const totalQuestions = 10;
let correctAnswer = 0; // เก็บคำตอบที่ถูกต้องของข้อปัจจุบัน

// UI References
const screens = document.querySelectorAll('.screen');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('current-score');
const qNumEl = document.getElementById('current-question-num');
const qTextEl = document.getElementById('question-text');
const ansGrid = document.getElementById('answers-grid');

// --- Navigation Functions ---

function showScreen(screenId) {
    screens.forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function goHome() {
    clearInterval(timerInterval);
    showScreen('screen-start');
}

function goToMenu() {
    const nameInput = document.getElementById('player-name').value;
    if (!nameInput.trim()) {
        alert("กรุณากรอกชื่อก่อนเริ่มเล่น");
        return;
    }
    currentPlayer = nameInput;
    showScreen('screen-menu');
}

function showHowTo() { showScreen('screen-howto'); }

function showLeaderboard() {
    renderLeaderboard();
    showScreen('screen-leaderboard');
}

function quitGame() {
    if(confirm("ต้องการยกเลิกการเล่นใช่ไหม?")) {
        goHome();
    }
}

// --- Game Logic ---

function startGame(mode) {
    currentMode = mode;
    currentScore = 0;
    currentQuestionIndex = 0;
    updateScoreDisplay();
    showScreen('screen-game');
    nextQuestion();
}

function nextQuestion() {
    if (currentQuestionIndex >= totalQuestions) {
        endGame();
        return;
    }

    currentQuestionIndex++;
    qNumEl.innerText = currentQuestionIndex;
    
    // Reset Timer
    clearInterval(timerInterval);
    timeLeft = 20;
    timerEl.innerText = timeLeft;
    startTimer();

    generateQuestion();
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        timerEl.innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            // Timeout - ถือว่าผิดหรือข้ามไปเลย
            alert("หมดเวลา!");
            nextQuestion();
        }
    }, 1000);
}

function skipQuestion() {
    currentScore = Math.max(0, currentScore - 5);
    updateScoreDisplay();
    nextQuestion();
}

function updateScoreDisplay() {
    scoreEl.innerText = currentScore;
}

function checkAnswer(selectedVal) {
    clearInterval(timerInterval);
    if (selectedVal == correctAnswer) {
        currentScore += 10;
        updateScoreDisplay();
        // Feedback visual could go here
    } else {
        // Wrong answer
    }
    nextQuestion();
}

function endGame() {
    document.getElementById('result-name').innerText = currentPlayer;
    document.getElementById('result-score').innerText = currentScore;
    saveScore(currentPlayer, currentScore);
    showScreen('screen-result');
}

// --- Math Generation Engine (หัวใจหลักของโจทย์) ---

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestion() {
    let question = "";
    let answer = 0;
    let choices = [];

    switch (currentMode) {
        case 'basic': // บวก ลบ คูณ หาร
            const ops = ['+', '-', '*', '/'];
            const op = ops[randomInt(0, 3)];
            let a, b;
            if (op === '/') {
                b = randomInt(2, 12);
                answer = randomInt(2, 20); // คำตอบ
                a = b * answer;
                question = `${a} ÷ ${b} = ?`;
            } else if (op === '*') {
                a = randomInt(5, 20);
                b = randomInt(2, 12);
                answer = a * b;
                question = `${a} × ${b} = ?`;
            } else {
                a = randomInt(10, 100);
                b = randomInt(10, 100);
                if (op === '-') {
                    if (a < b) [a, b] = [b, a]; // ให้ผลลบไม่ติดลบเพื่อความง่าย (หรือติดลบก็ได้ถ้าระดับ ม.3)
                    answer = a - b;
                } else {
                    answer = a + b;
                }
                question = `${a} ${op} ${b} = ?`;
            }
            break;

        case 'area': // พื้นที่
            const shapes = ['สี่เหลี่ยมจัตุรัส', 'สี่เหลี่ยมผืนผ้า', 'สามเหลี่ยม'];
            const shape = shapes[randomInt(0, 2)];
            if (shape === 'สี่เหลี่ยมจัตุรัส') {
                const side = randomInt(5, 20);
                question = `พื้นที่ของ${shape}ที่มีด้านยาว ${side} หน่วย คือ?`;
                answer = side * side;
            } else if (shape === 'สี่เหลี่ยมผืนผ้า') {
                const w = randomInt(5, 15);
                const h = randomInt(5, 15);
                question = `พื้นที่ของ${shape} กว้าง ${w} ยาว ${h} คือ?`;
                answer = w * h;
            } else {
                const base = randomInt(4, 16); // make base even for easier calc
                const high = randomInt(5, 20);
                question = `พื้นที่สามเหลี่ยม ฐาน ${base} สูง ${high} คือ?`;
                answer = 0.5 * base * high;
            }
            break;

        case 'variable': // หาค่าตัวแปร (สมการเชิงเส้น 1 ตัวแปร) ax + b = c
            const x = randomInt(-10, 10);
            const coef = randomInt(2, 9);
            const constant = randomInt(-20, 20);
            const result = (coef * x) + constant;
            question = `จงหาค่า x: ${coef}x ${constant >= 0 ? '+' : ''}${constant} = ${result}`;
            answer = x;
            break;

        case 'linear': // ระบบสมการ (ประยุกต์ง่ายๆ หรือหาค่า x, y)
            // โจทย์ระดับ ม.3 ให้หาค่า y จากสมการเส้นตรง เมื่อกำหนด x
            const m = randomInt(-5, 5);
            const c = randomInt(-10, 10);
            const inputX = randomInt(1, 5);
            // y = mx + c
            answer = (m * inputX) + c;
            question = `กำหนดสมการ y = ${m}x ${c >=0?'+':''}${c} \nเมื่อ x = ${inputX}, y มีค่าเท่าใด?`;
            break;

        case 'quadratic': // สมการกำลังสอง (หาคำตอบของสมการ)
            // สร้างจากคำตอบ (x-r1)(x-r2) = 0 -> x^2 - (r1+r2)x + r1r2 = 0
            const r1 = randomInt(1, 9);
            const r2 = randomInt(1, 9);
            // เลือกให้ตอบค่าใดค่าหนึ่ง หรือโจทย์ถามผลบวกคำตอบ (เพื่อความง่ายใน choice เดียว)
            // เอาเป็นถาม "ค่าบวกที่เป็นคำตอบ"
            const b_term = -(r1 + r2);
            const c_term = r1 * r2;
            question = `จงหาคำตอบที่เป็นบวกของสมการ: x² ${b_term >=0?'+':''}${b_term}x + ${c_term} = 0`;
            // สุ่มว่าตอบ r1 หรือ r2 (จริงๆ r1,r2 เป็นบวกทั้งคู่จาก code บน)
            answer = Math.max(r1, r2); 
            break;

        case 'geometry': // เรขาคณิต (พีทาโกรัส)
            // หาด้านตรงข้ามมุมฉาก c^2 = a^2 + b^2
            const sets = [[3,4,5], [5,12,13], [6,8,10], [8,15,17]];
            const set = sets[randomInt(0, sets.length-1)];
            question = `สามเหลี่ยมมุมฉากมีด้านประกอบมุมฉากยาว ${set[0]} และ ${set[1]} \nด้านตรงข้ามมุมฉากยาวเท่าใด?`;
            answer = set[2];
            break;
    }

    correctAnswer = answer;
    qTextEl.innerText = question;
    generateChoices(answer);
}

function generateChoices(correct) {
    let choicesSet = new Set();
    choicesSet.add(correct);

    while(choicesSet.size < 4) {
        // สร้างตัวหลอก (Distractors) ให้ใกล้เคียงคำตอบ
        let offset = randomInt(-10, 10);
        let val = correct + offset;
        if (val !== correct) {
            // ป้องกันทศนิยมแปลกๆ (กรณีหาร)
            if(Number.isInteger(correct)) val = Math.round(val);
            else val = parseFloat(val.toFixed(2));
            
            choicesSet.add(val);
        }
    }

    let choicesArr = Array.from(choicesSet);
    // Shuffle choices
    choicesArr.sort(() => Math.random() - 0.5);

    ansGrid.innerHTML = '';
    choicesArr.forEach(c => {
        const btn = document.createElement('button');
        btn.classList.add('ans-btn');
        btn.innerText = c;
        btn.onclick = () => checkAnswer(c);
        ansGrid.appendChild(btn);
    });
}

// --- Leaderboard System (Local Storage) ---
function saveScore(name, score) {
    let scores = JSON.parse(localStorage.getItem('mathMasterScores')) || [];
    scores.push({ name, score, date: new Date().toLocaleDateString() });
    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0, 5); // Keep top 5
    localStorage.setItem('mathMasterScores', JSON.stringify(scores));
}

function renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    let scores = JSON.parse(localStorage.getItem('mathMasterScores')) || [];
    list.innerHTML = scores.map((s, i) => `
        <li>
            <span>#${i+1} ${s.name}</span>
            <b>${s.score} คะแนน</b>
        </li>
    `).join('');
    
    if(scores.length === 0) list.innerHTML = "<p style='text-align:center'>ยังไม่มีประวัติการเล่น</p>";
}