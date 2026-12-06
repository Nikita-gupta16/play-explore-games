const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("bestScore");
const levelElement = document.getElementById("level");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const TILE_SIZE = 30;
const TILE_COUNT = canvas.width / TILE_SIZE;

let snake;
let food;

let direction;
let nextDirection;

let score = 0;
let level = 1;

let gameRunning = false;
let gamePaused = false;
let gameOver = false;

let gameTimer;

let bestScore = Number(localStorage.getItem("snakeBestScore")) || 0;

bestScoreElement.textContent = bestScore;


// INITIALIZE GAME

function initializeGame() {

    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    level = 1;

    gameOver = false;
    gamePaused = false;
    gameRunning = false;

    scoreElement.textContent = score;
    levelElement.textContent = level;

    pauseBtn.textContent = "⏸ Pause";

    createFood();
    drawGame();
}


// CREATE FOOD

function createFood() {

    do {

        food = {
            x: Math.floor(Math.random() * TILE_COUNT),
            y: Math.floor(Math.random() * TILE_COUNT)
        };

    } while (
        snake.some(part =>
            part.x === food.x && part.y === food.y
        )
    );

}


// DRAW GAME

function drawGame() {

    ctx.fillStyle = "#101a2c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // GRID

    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;

    for (let i = 0; i <= TILE_COUNT; i++) {

        ctx.beginPath();
        ctx.moveTo(i * TILE_SIZE, 0);
        ctx.lineTo(i * TILE_SIZE, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * TILE_SIZE);
        ctx.lineTo(canvas.width, i * TILE_SIZE);
        ctx.stroke();

    }

    // FOOD

    ctx.fillStyle = "#fb4444";
    ctx.shadowColor = "#fb4444";
    ctx.shadowBlur = 15;

    ctx.beginPath();

    ctx.arc(
        food.x * TILE_SIZE + TILE_SIZE / 2,
        food.y * TILE_SIZE + TILE_SIZE / 2,
        TILE_SIZE / 2 - 4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;

    // SNAKE

    snake.forEach((part, index) => {

        ctx.fillStyle = index === 0 ? "#4ade80" : "#22c55e";

        ctx.shadowColor = "#22c55e";
        ctx.shadowBlur = index === 0 ? 12 : 3;

        ctx.fillRect(
            part.x * TILE_SIZE + 2,
            part.y * TILE_SIZE + 2,
            TILE_SIZE - 4,
            TILE_SIZE - 4
        );

    });

    ctx.shadowBlur = 0;

}


// GAME LOOP

function updateGame() {

    if (!gameRunning || gamePaused || gameOver) {
        return;
    }

    direction = { ...nextDirection };

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    const eatingFood =
        head.x === food.x && head.y === food.y;

    // CHECK WALL COLLISION

    if (
        head.x < 0 ||
        head.x >= TILE_COUNT ||
        head.y < 0 ||
        head.y >= TILE_COUNT
    ) {

        endGame();
        return;

    }

    // CHECK SELF COLLISION

    const bodyToCheck = eatingFood
        ? snake
        : snake.slice(0, -1);

    const hitBody = bodyToCheck.some(part =>
        part.x === head.x && part.y === head.y
    );

    if (hitBody) {

        endGame();
        return;

    }

    // MOVE SNAKE

    snake.unshift(head);

    // EAT FOOD

    if (eatingFood) {

        score += 10;

        scoreElement.textContent = score;

        createFood();

        updateLevel();

    } else {

        snake.pop();

    }

    drawGame();

}


// LEVEL SYSTEM

function updateLevel() {

    const newLevel = Math.floor(score / 50) + 1;

    if (newLevel !== level) {

        level = newLevel;

        levelElement.textContent = level;

        clearInterval(gameTimer);

        gameTimer = setInterval(
            updateGame,
            Math.max(65, 150 - (level - 1) * 12)
        );

    }

}


// START GAME

function startGame() {

    if (gameOver) {
        initializeGame();
    }

    if (gameRunning && !gamePaused) {
        return;
    }

    gameRunning = true;
    gamePaused = false;

    overlay.style.display = "none";

    pauseBtn.textContent = "⏸ Pause";

    clearInterval(gameTimer);

    gameTimer = setInterval(
        updateGame,
        Math.max(65, 150 - (level - 1) * 12)
    );

}


// GAME OVER

function endGame() {

    gameRunning = false;
    gameOver = true;

    clearInterval(gameTimer);

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("snakeBestScore", bestScore);

        bestScoreElement.textContent = bestScore;

    }

    overlayTitle.textContent = "💥 Game Over!";

    overlayText.textContent =
        `Your Score: ${score} | Best Score: ${bestScore}`;

    startBtn.textContent = "🔄 Play Again";

    overlay.style.display = "flex";

    pauseBtn.textContent = "⏸ Pause";

}


// PAUSE GAME

function pauseGame() {

    if (!gameRunning || gameOver) {
        return;
    }

    gamePaused = !gamePaused;

    if (gamePaused) {

        pauseBtn.textContent = "▶ Resume";

        overlayTitle.textContent = "⏸ Game Paused";

        overlayText.textContent = "Take a break! Resume when ready.";

        startBtn.textContent = "▶ Resume";

        overlay.style.display = "flex";

    } else {

        overlay.style.display = "none";

        pauseBtn.textContent = "⏸ Pause";

    }

}


// CHANGE DIRECTION

function changeDirection(newDirection) {

    if (!gameRunning || gamePaused || gameOver) {
        return;
    }

    // Prevent moving directly backwards

    if (
        newDirection.x === -direction.x &&
        newDirection.y === -direction.y
    ) {
        return;
    }

    nextDirection = newDirection;

}


// KEYBOARD CONTROLS

document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    const directions = {

        arrowup: { x: 0, y: -1 },
        w: { x: 0, y: -1 },

        arrowdown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },

        arrowleft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },

        arrowright: { x: 1, y: 0 },
        d: { x: 1, y: 0 }

    };

    if (directions[key]) {

        event.preventDefault();

        changeDirection(directions[key]);

    }

});


// MOBILE BUTTONS

document.querySelectorAll("[data-direction]").forEach(button => {

    button.addEventListener("click", function() {

        const directions = {

            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 }

        };

        changeDirection(directions[this.dataset.direction]);

    });

});


// BUTTON EVENTS

startBtn.addEventListener("click", function() {

    if (gamePaused) {

        gamePaused = false;

        gameRunning = true;

        overlay.style.display = "none";

        pauseBtn.textContent = "⏸ Pause";

    } else {

        startGame();

    }

});

pauseBtn.addEventListener("click", pauseGame);

restartBtn.addEventListener("click", function() {

    clearInterval(gameTimer);

    initializeGame();

    startGame();

});


// STARTING SCREEN

initializeGame();