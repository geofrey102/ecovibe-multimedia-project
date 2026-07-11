// ===== AUDIO SYSTEM =====
let audioEnabled = true;
let bgMusic = document.getElementById('bgMusic');
let audioBtn = document.getElementById('audioToggle');
let audioCtx = null;

try {
    let AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
        audioCtx = new AudioContextClass();
    }
} catch (e) {
    console.log('Web Audio API not supported');
}

function playTone(freq, type, dur) {
    if (!audioEnabled || !audioCtx) return;
    try {
        let osc = audioCtx.createOscillator();
        let gain = audioCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + (dur || 0.3));
        osc.start();
        osc.stop(audioCtx.currentTime + (dur || 0.3));
    } catch (e) {
        console.log('Audio error:', e);
    }
}

function playCorrectSound() {
    playTone(523, 'sine', 0.1);
    setTimeout(function() { playTone(659, 'sine', 0.1); }, 100);
    setTimeout(function() { playTone(784, 'sine', 0.3); }, 200);
}

function playWrongSound() {
    playTone(200, 'sawtooth', 0.3);
}

function playClickSound() {
    playTone(800, 'sine', 0.05);
}

audioBtn.addEventListener('click', function() {
    audioEnabled = !audioEnabled;
    audioBtn.textContent = audioEnabled ? '🔊 Sound On' : '🔇 Sound Off';
    if (audioEnabled) {
        bgMusic.play().catch(function(e) { console.log('BG music error:', e); });
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } else {
        bgMusic.pause();
    }
    playClickSound();
});

// ===== NARRATION =====
let narrations = {
    '1880': '1880: Negative 0.16 degrees Celsius. The baseline era. The Industrial Revolution has just begun.',
    '1920': '1920: Negative 0.27 degrees Celsius. Slight cooling observed due to volcanic aerosols reflecting sunlight.',
    '1960': '1960: Negative 0.03 degrees Celsius. The post-war industrial boom accelerates carbon emissions worldwide.',
    '1980': '1980: Positive 0.26 degrees Celsius. Scientists detect the first clear warming signal above natural variability.',
    '2000': '2000: Positive 0.40 degrees Celsius. This becomes the warmest decade on record at that time.',
    '2024': '2024: Positive 1.28 degrees Celsius. We are approaching the critical 1.5 degree threshold. Immediate action is urgent.'
};

function playNarration(bar) {
    let year = bar.getAttribute('data-year');
    let text = narrations[year];
    let box = document.getElementById('narrationBox');
    box.textContent = '🔊 ' + text;

    if (audioEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        let u = new SpeechSynthesisUtterance(text);
        u.rate = 0.9;
        u.pitch = 1;
        window.speechSynthesis.speak(u);
    }

    playClickSound();

    let allBars = document.querySelectorAll('.chart-bar');
    allBars.forEach(function(b) { b.style.opacity = '0.5'; });
    bar.style.opacity = '1';
    setTimeout(function() {
        allBars.forEach(function(b) { b.style.opacity = '1'; });
    }, 2000);
}

// ===== QUIZ =====
let quizData = [
    {
        q: "Which gas is the primary contributor to the greenhouse effect?",
        opts: ["Oxygen (O₂)", "Carbon Dioxide (CO₂)", "Nitrogen (N₂)", "Argon (Ar)"],
        ans: 1,
        expl: "CO₂ accounts for approximately 76% of global greenhouse gas emissions from human activities."
    },
    {
        q: "What percentage of Earth's surface is covered by oceans?",
        opts: ["51%", "61%", "71%", "81%"],
        ans: 2,
        expl: "Oceans cover about 71% of Earth's surface and absorb 90% of excess atmospheric heat."
    },
    {
        q: "Which renewable energy source is currently the largest globally?",
        opts: ["Solar Power", "Wind Power", "Hydropower", "Geothermal"],
        ans: 2,
        expl: "Hydropower generates about 15% of global electricity — more than all other renewables combined."
    },
    {
        q: "How much has global sea level risen since 1900?",
        opts: ["About 10 cm", "About 20 cm", "About 30 cm", "About 40 cm"],
        ans: 1,
        expl: "Global sea levels have risen approximately 20 cm since 1900, and the rate is accelerating."
    },
    {
        q: "What is the target global warming limit set by the Paris Agreement?",
        opts: ["1.0°C", "1.5°C", "2.0°C", "2.5°C"],
        ans: 1,
        expl: "The Paris Agreement aims to limit global warming to 1.5°C above pre-industrial levels."
    }
];

let currentQ = 0;
let score = 0;

function loadQuestion() {
    let q = quizData[currentQ];
    document.getElementById('qNum').textContent = currentQ + 1;
    document.getElementById('questionText').textContent = q.q;
    document.getElementById('progressBar').style.width = ((currentQ + 1) / quizData.length * 100) + '%';

    let grid = document.getElementById('optionsGrid');
    grid.innerHTML = '';
    let labels = ['A', 'B', 'C', 'D'];
    q.opts.forEach(function(opt, i) {
        let btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = labels[i] + ') ' + opt;
        btn.onclick = function() { checkAnswer(i, btn); };
        grid.appendChild(btn);
    });

    document.getElementById('feedbackArea').innerHTML = '';
    document.getElementById('feedbackArea').className = 'feedback-area';
}

function checkAnswer(selIdx, btn) {
    let q = quizData[currentQ];
    let fb = document.getElementById('feedbackArea');
    let allBtns = document.querySelectorAll('.option-btn');
    allBtns.forEach(function(b) { b.disabled = true; });

    allBtns[q.ans].classList.add('correct');
    if (selIdx !== q.ans) {
        btn.classList.add('wrong');
        playWrongSound();
        fb.innerHTML = '❌ <strong>Incorrect.</strong> ' + q.expl;
        fb.className = 'feedback-area feedback-wrong';
    } else {
        score++;
        playCorrectSound();
        fb.innerHTML = '✅ <strong>Correct!</strong> ' + q.expl;
        fb.className = 'feedback-area feedback-correct';
    }

    setTimeout(function() {
        currentQ++;
        if (currentQ < quizData.length) {
            loadQuestion();
        } else {
            showResults();
        }
    }, 2500);
}

function showResults() {
    document.getElementById('quizContainer').style.display = 'none';
    document.getElementById('quizResult').style.display = 'block';
    document.getElementById('finalScore').textContent = score;

    let msg = '';
    if (score === 5) msg = "Perfect! You're an environmental champion! 🌟";
    else if (score === 4) msg = "Excellent! You really know your stuff! 🎉";
    else if (score === 3) msg = "Good job! Room for improvement. 📚";
    else if (score === 2) msg = "Keep learning! The planet needs informed citizens. 🌱";
    else if (score === 1) msg = "Time to study up! Every bit of knowledge helps. 📖";
    else msg = "Don't worry — awareness starts with curiosity! 🌍";

    document.getElementById('resultMessage').textContent = msg;
    playCorrectSound();
}

function resetQuiz() {
    currentQ = 0;
    score = 0;
    document.getElementById('quizContainer').style.display = 'block';
    document.getElementById('quizResult').style.display = 'none';
    loadQuestion();
}

// ===== NAV HIGHLIGHTING =====
let sections = document.querySelectorAll('section');
let navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', function() {
    let cur = '';
    sections.forEach(function(s) {
        if (window.scrollY >= s.offsetTop - 200) {
            cur = s.getAttribute('id');
        }
    });
    navLinks.forEach(function(l) {
        l.classList.remove('active');
        if (l.getAttribute('href') === '#' + cur) {
            l.classList.add('active');
        }
    });
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(function(a) {
    a.addEventListener('click', function(e) {
        e.preventDefault();
        let target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            playClickSound();
        }
    });
});

// ===== INIT =====
window.addEventListener('DOMContentLoaded', function() {
    loadQuestion();
});