const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// UI
const menu = document.getElementById("menu");
const levelScreen = document.getElementById("level");
const gameOverScreen = document.getElementById("gameOverScreen");
const playBtn = document.getElementById("playBtn");
const restartBtn = document.getElementById("restartBtn");
const levelBtns = document.querySelectorAll(".levelBtn");
const coinsDisplay = document.getElementById("coinsDisplay");

// GAME STATE
let gameStarted = false;
let gameOver = false;
let difficulty = null;
let score = 0;
let coins = 0;

// PLAYER
let player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 15,
    speed: 5
};

let keys = {};
let mouse = { x: 0, y: 0 };
let bullets = [];
let enemies = [];

// TIMER
let timeLimit = 60;
let startTime = 0;

// SETTINGS
let settings = {
    easy: { time: 60, spawn: 0.01, speed: 1 },
    medium: { time: 45, spawn: 0.02, speed: 1.5 },
    hard: { time: 30, spawn: 0.03, speed: 2 },
    impossible: { time: 20, spawn: 0.05, speed: 3 }
};

// MENU → LEVEL
playBtn.onclick = () => {
    menu.classList.add("hidden");
    levelScreen.classList.remove("hidden");
};

// LEVEL → GAME
levelBtns.forEach(btn => {
    btn.onclick = () => {
        difficulty = btn.dataset.level;

        let s = settings[difficulty];
        timeLimit = s.time;
        startTime = Date.now();

        gameStarted = true;
        gameOver = false;

        levelScreen.classList.add("hidden");
    };
});

// RESTART
restartBtn.onclick = () => {
    coins += score;
    coinsDisplay.innerText = "Coins: " + coins;

    score = 0;
    bullets = [];
    enemies = [];
    difficulty = null;
    gameStarted = false;
    gameOver = false;

    gameOverScreen.classList.add("hidden");
    menu.classList.remove("hidden");
};

// INPUT
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

canvas.addEventListener("mousemove", e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

canvas.addEventListener("click", () => {
    if (!gameStarted || gameOver) return;

    let angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

    bullets.push({
        x: player.x,
        y: player.y,
        dx: Math.cos(angle) * 7,
        dy: Math.sin(angle) * 7
    });
});

// BACKGROUND
function drawBG() {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 60; i++) {
        let x = (i * 40 + Date.now() * 0.05) % canvas.width;
        let y = (i * 70) % canvas.height;

        ctx.fillStyle = "rgba(0,255,255,0.1)";
        ctx.fillRect(x, y, 2, 2);
    }
}

// PLAYER
function drawPlayer() {
    ctx.fillStyle = "#00f7ff";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
    ctx.fill();
}

// BULLETS
function updateBullets() {
    bullets.forEach((b, i) => {
        b.x += b.dx;
        b.y += b.dy;

        ctx.fillStyle = "#fff700";
        ctx.fillRect(b.x, b.y, 5, 5);

        if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) {
            bullets.splice(i, 1);
        }
    });
}

// ENEMIES
function updateEnemies() {
    enemies.forEach((e, i) => {
        let angle = Math.atan2(player.y - e.y, player.x - e.x);
        let speed = settings[difficulty].speed;

        e.x += Math.cos(angle) * speed;
        e.y += Math.sin(angle) * speed;

        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();

        if (Math.hypot(player.x - e.x, player.y - e.y) < 20) {
            gameOver = true;
        }

        bullets.forEach((b, j) => {
            if (Math.hypot(b.x - e.x, b.y - e.y) < 15) {
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                score++;
            }
        });
    });
}

// LOOP
function update() {
    drawBG();
    drawPlayer();

    if (gameStarted) {

        if (keys["w"]) player.y -= player.speed;
        if (keys["s"]) player.y += player.speed;
        if (keys["a"]) player.x -= player.speed;
        if (keys["d"]) player.x += player.speed;

        let elapsed = (Date.now() - startTime) / 1000;
        let timeLeft = Math.max(0, timeLimit - elapsed);

        if (!gameOver) {
            if (Math.random() < settings[difficulty].spawn) {
                enemies.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: 15
                });
            }

            updateBullets();
            updateEnemies();

            if (timeLeft <= 0) gameOver = true;
        }

        ctx.fillStyle = "#00f7ff";
        ctx.fillText("Score: " + score, 20, 30);
        ctx.fillText("Time: " + timeLeft.toFixed(1), 20, 60);

        if (gameOver) {
            gameOverScreen.classList.remove("hidden");
        }

    } else {
        ctx.fillStyle = "#00f7ff";
        ctx.fillText("Click Tap to Play", canvas.width / 2 - 100, canvas.height / 2);
    }

    requestAnimationFrame(update);
}

update();