// ======================================
// CAR RACING GAME - GAME 5
// ======================================


// HTML ELEMENTS

const canvas = document.getElementById("gameCanvas");

const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");

const levelElement = document.getElementById("level");

const speedElement = document.getElementById("speed");

const bestScoreElement = document.getElementById("bestScore");

const overlay = document.getElementById("overlay");

const overlayTitle = document.getElementById("overlayTitle");

const overlayMessage = document.getElementById("overlayMessage");

const startBtn = document.getElementById("startBtn");

const nextLevelBtn = document.getElementById("nextLevelBtn");

const restartBtn = document.getElementById("restartBtn");

const leftBtn = document.getElementById("leftBtn");

const rightBtn = document.getElementById("rightBtn");

const soundBtn = document.getElementById("soundBtn");


// ======================================
// GAME VARIABLES
// ======================================

let score = 0;

let level = 1;

let speed = 3;

let bestScore =
    Number(localStorage.getItem("carRaceBestScore")) || 0;

let gameRunning = false;

let gameFinished = false;

let animationId = null;

let enemyCars = [];

let roadLines = [];

let frame = 0;

let leftPressed = false;

let rightPressed = false;

let soundOn = true;

let audioContext = null;


// PLAYER CAR

const player = {

    x: 175,

    y: 480,

    width: 50,

    height: 90,

    color: "#ef4444",

    movement: 6

};


// GAME SETTINGS

const road = {

    x: 50,

    width: 300

};


// TARGET SCORE

function getTargetScore() {

    return level * 500;

}


// ======================================
// DISPLAY
// ======================================

function updateDisplay() {

    scoreElement.textContent = score;

    levelElement.textContent = level;

    speedElement.textContent = speed;

    bestScoreElement.textContent = bestScore;

}


// ======================================
// DRAW ROAD
// ======================================

function drawRoad() {

    // Grass

    ctx.fillStyle = "#166534";

    ctx.fillRect(0, 0, 400, 600);


    // Road

    ctx.fillStyle = "#333333";

    ctx.fillRect(road.x, 0, road.width, 600);


    // Road borders

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(road.x, 0, 6, 600);

    ctx.fillRect(road.x + road.width - 6, 0, 6, 600);


    // Road lane markings

    ctx.fillStyle = "#facc15";

    roadLines.forEach(line => {

        ctx.fillRect(195, line.y, 8, 45);

    });

}


// ======================================
// DRAW CAR
// ======================================

function drawCar(car, color) {

    const x = car.x;

    const y = car.y;

    const w = car.width;

    const h = car.height;


    // Car shadow

    ctx.fillStyle = "rgba(0,0,0,0.4)";

    ctx.fillRect(x + 5, y + 8, w, h);


    // Wheels

    ctx.fillStyle = "#111827";

    ctx.fillRect(x - 5, y + 15, 9, 23);

    ctx.fillRect(x + w - 4, y + 15, 9, 23);

    ctx.fillRect(x - 5, y + 58, 9, 23);

    ctx.fillRect(x + w - 4, y + 58, 9, 23);


    // Car body

    ctx.fillStyle = color;

    ctx.beginPath();

    ctx.roundRect(x, y, w, h, 12);

    ctx.fill();


    // Windows

    ctx.fillStyle = "#93c5fd";

    ctx.fillRect(x + 9, y + 15, w - 18, 23);

    ctx.fillRect(x + 9, y + 53, w - 18, 15);


    // Headlights

    ctx.fillStyle = "#fef08a";

    ctx.fillRect(x + 5, y + 3, 10, 7);

    ctx.fillRect(x + w - 15, y + 3, 10, 7);


    // Rear lights

    ctx.fillStyle = "#dc2626";

    ctx.fillRect(x + 5, y + h - 8, 10, 6);

    ctx.fillRect(x + w - 15, y + h - 8, 10, 6);

}


// ======================================
// CREATE ROAD LINES
// ======================================

function createRoadLines() {

    roadLines = [];

    for (let i = 0; i < 8; i++) {

        roadLines.push({

            y: i * 100

        });

    }

}


// ======================================
// MOVE ROAD
// ======================================

function moveRoad() {

    roadLines.forEach(line => {

        line.y += speed;

        if (line.y > 600) {

            line.y = -50;

        }

    });

}


// ======================================
// CREATE ENEMY CAR
// ======================================

function createEnemy() {

    const lanes = [90, 175, 260];

    const x = lanes[Math.floor(Math.random() * lanes.length)];

    const colors = [
        "#2563eb",
        "#eab308",
        "#16a34a",
        "#9333ea",
        "#f97316"
    ];

    const color =
        colors[Math.floor(Math.random() * colors.length)];


    enemyCars.push({

        x: x,

        y: -100,

        width: 50,

        height: 90,

        color: color

    });

}


// ======================================
// MOVE ENEMIES
// ======================================

function moveEnemies() {

    enemyCars.forEach(car => {

        car.y += speed + level;

    });


    // Remove cars outside screen

    enemyCars = enemyCars.filter(car => {

        return car.y < 650;

    });


    // Generate new cars

    if (frame % Math.max(35, 90 - level * 5) === 0) {

        createEnemy();

    }

}


// ======================================
// COLLISION DETECTION
// ======================================

function checkCollision(car1, car2) {

    const padding = 8;

    return (

        car1.x + padding < car2.x + car2.width - padding &&

        car1.x + car1.width - padding > car2.x + padding &&

        car1.y + padding < car2.y + car2.height - padding &&

        car1.y + car1.height - padding > car2.y + padding

    );

}


// ======================================
// CHECK PLAYER COLLISION
// ======================================

function checkGameCollision() {

    for (let enemy of enemyCars) {

        if (checkCollision(player, enemy)) {

            loseGame();

            return;

        }

    }

}


// ======================================
// PLAYER MOVEMENT
// ======================================

function movePlayer() {

    if (leftPressed) {

        player.x -= player.movement;

    }

    if (rightPressed) {

        player.x += player.movement;

    }


    // Keep car inside road

    player.x = Math.max(

        road.x + 10,

        Math.min(road.x + road.width - player.width - 10, player.x)

    );

}


// ======================================
// SCORE
// ======================================

function updateScore() {

    if (frame % 10 === 0) {

        score += 1;

        updateDisplay();

    }

}


// ======================================
// LEVEL COMPLETED
// ======================================

function winGame() {

    gameRunning = false;

    gameFinished = true;

    cancelAnimationFrame(animationId);


    updateBestScore();


    overlayTitle.textContent = "🏆 LEVEL COMPLETED!";

    overlayMessage.textContent =
        `Excellent driving! You completed Level ${level}. Your score is ${score}.`;


    startBtn.hidden = true;

    nextLevelBtn.hidden = false;

    restartBtn.hidden = true;

    overlay.style.display = "flex";

}


// ======================================
// GAME OVER
// ======================================

function loseGame() {

    if (!gameRunning) return;

    gameRunning = false;

    gameFinished = true;

    cancelAnimationFrame(animationId);


    updateBestScore();


    overlayTitle.textContent = "💥 GAME OVER!";

    overlayMessage.textContent =
        `You crashed! Your final score is ${score}. Try again!`;


    startBtn.hidden = true;

    nextLevelBtn.hidden = true;

    restartBtn.hidden = false;

    overlay.style.display = "flex";

}


// ======================================
// BEST SCORE
// ======================================

function updateBestScore() {

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem(
            "carRaceBestScore",
            bestScore
        );

    }

    updateDisplay();

}


// ======================================
// GAME LOOP
// ======================================

function gameLoop() {

    if (!gameRunning) return;


    frame++;


    // Background

    drawRoad();


    // Road animation

    moveRoad();


    // Player movement

    movePlayer();


    // Enemy movement

    moveEnemies();


    // Draw enemies

    enemyCars.forEach(car => {

        drawCar(car, car.color);

    });


    // Draw player

    drawCar(player, player.color);


    // Score

    updateScore();


    // Collision

    checkGameCollision();


    // Check win

    if (score >= getTargetScore()) {

        winGame();

        return;

    }


    // Increase difficulty

    speed = 3 + Math.floor(score / 150);


    updateDisplay();


    animationId = requestAnimationFrame(gameLoop);

}


// ======================================
// START GAME
// ======================================

function startGame() {

    if (gameRunning) return;

    gameRunning = true;

    gameFinished = false;

    overlay.style.display = "none";

    startBtn.hidden = true;

    nextLevelBtn.hidden = true;

    restartBtn.hidden = true;


    if (soundOn) {

        playSound(500, 0.08);

    }


    gameLoop();

}


// ======================================
// NEXT LEVEL
// ======================================

function nextLevel() {

    if (!gameFinished) return;

    level++;

    score = 0;

    speed = 3 + level;

    enemyCars = [];

    frame = 0;

    player.x = 175;

    createRoadLines();

    updateDisplay();


    overlayTitle.textContent =
        `🏎️ LEVEL ${level}`;

    overlayMessage.textContent =
        `Avoid the enemy cars! Reach ${getTargetScore()} points to win.`;


    startBtn.hidden = false;

    nextLevelBtn.hidden = true;

    restartBtn.hidden = true;

    overlay.style.display = "flex";

}


// ======================================
// RESTART GAME
// ======================================

function restartGame() {

    cancelAnimationFrame(animationId);

    level = 1;

    score = 0;

    speed = 3;

    frame = 0;

    enemyCars = [];

    player.x = 175;

    leftPressed = false;

    rightPressed = false;

    gameRunning = false;

    gameFinished = false;

    createRoadLines();

    updateDisplay();


    overlayTitle.textContent = "🏎️ CAR RACING";

    overlayMessage.textContent =
        "Avoid enemy cars and reach the target score!";


    startBtn.hidden = false;

    nextLevelBtn.hidden = true;

    restartBtn.hidden = true;

    overlay.style.display = "flex";

}


// ======================================
// SOUND EFFECT
// ======================================

function playSound(frequency, duration) {

    if (!soundOn) return;

    try {

        audioContext ??= new (
            window.AudioContext ||
            window.webkitAudioContext
        )();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();

        const gain = audioContext.createGain();

        oscillator.connect(gain);

        gain.connect(audioContext.destination);

        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(
            0.08,
            audioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.start();

        oscillator.stop(
            audioContext.currentTime + duration
        );

    } catch (error) {

        console.log("Sound unavailable:", error);

    }

}


// ======================================
// SOUND BUTTON
// ======================================

soundBtn.addEventListener("click", function () {

    soundOn = !soundOn;

    soundBtn.textContent =
        soundOn ? "🔊 Sound ON" : "🔇 Sound OFF";

    if (soundOn) {

        playSound(600, 0.15);

    }

});


// ======================================
// KEYBOARD CONTROLS
// ======================================

document.addEventListener("keydown", function (event) {

    if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) {

        event.preventDefault();

    }

    if (event.key === "ArrowLeft") {

        leftPressed = true;

    }

    if (event.key === "ArrowRight") {

        rightPressed = true;

    }

});


document.addEventListener("keyup", function (event) {

    if (event.key === "ArrowLeft") {

        leftPressed = false;

    }

    if (event.key === "ArrowRight") {

        rightPressed = false;

    }

});


// ======================================
// MOBILE CONTROLS
// ======================================

function addControl(button, direction) {

    button.addEventListener("pointerdown", function (event) {

        event.preventDefault();

        if (direction === "left") {

            leftPressed = true;

        } else {

            rightPressed = true;

        }

    });


    button.addEventListener("pointerup", function () {

        leftPressed = false;

        rightPressed = false;

    });


    button.addEventListener("pointerleave", function () {

        leftPressed = false;

        rightPressed = false;

    });


    button.addEventListener("pointercancel", function () {

        leftPressed = false;

        rightPressed = false;

    });

}


addControl(leftBtn, "left");

addControl(rightBtn, "right");


// ======================================
// BUTTON EVENTS
// ======================================

startBtn.addEventListener("click", startGame);

nextLevelBtn.addEventListener("click", nextLevel);

restartBtn.addEventListener("click", restartGame);


// ======================================
// INITIALIZE
// ======================================

createRoadLines();

updateDisplay();

overlay.style.display = "flex";