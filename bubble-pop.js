const gameArea = document.getElementById("gameArea");

const scoreText = document.getElementById("score");
const timeText = document.getElementById("time");
const levelText = document.getElementById("level");

const message = document.getElementById("message");

const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");

let score = 0;
let time = 30;
let level = 1;

let timer = null;
let bubbleTimer = null;
let gameRunning = false;

const TARGET_SCORE = 15;

function startGame() {

    clearInterval(timer);
    clearInterval(bubbleTimer);

    score = 0;
    time = 30;

    gameRunning = true;

    scoreText.textContent = score;
    timeText.textContent = time;
    levelText.textContent = level;

    message.textContent = "Pop the bubbles!";

    startBtn.hidden = true;
    nextBtn.hidden = true;
    restartBtn.hidden = true;

    gameArea.querySelectorAll(".bubble").forEach(bubble => bubble.remove());

    bubbleTimer = setInterval(createBubble, Math.max(350, 900 - level * 80));

    timer = setInterval(() => {

        time--;

        timeText.textContent = time;

        if (time <= 0) {
            endGame();
        }

    }, 1000);

}

function createBubble() {

    if (!gameRunning) return;

    const bubble = document.createElement("div");

    bubble.className = "bubble";

    const size = Math.floor(Math.random() * 35) + 35;

    const maxX = gameArea.clientWidth - size;
    const maxY = gameArea.clientHeight - size;

    bubble.style.width = size + "px";
    bubble.style.height = size + "px";

    bubble.style.left = Math.random() * maxX + "px";
    bubble.style.top = Math.random() * maxY + "px";

    bubble.addEventListener("click", () => {

        if (!gameRunning) return;

        score++;

        scoreText.textContent = score;

        bubble.remove();

        if (score >= TARGET_SCORE) {
            winGame();
        }

    });

    gameArea.appendChild(bubble);

    setTimeout(() => {
        bubble.remove();
    }, 2500);

}

function winGame() {

    gameRunning = false;

    clearInterval(timer);
    clearInterval(bubbleTimer);

    gameArea.querySelectorAll(".bubble").forEach(bubble => bubble.remove());

    message.textContent = "🎉 Level Completed!";

    nextBtn.hidden = false;
    restartBtn.hidden = true;

}

function endGame() {

    gameRunning = false;

    clearInterval(timer);
    clearInterval(bubbleTimer);

    gameArea.querySelectorAll(".bubble").forEach(bubble => bubble.remove());

    if (score >= TARGET_SCORE) {
        winGame();
    } else {
        message.textContent = "😢 Game Over! Try Again.";
        restartBtn.hidden = false;
    }

}

nextBtn.addEventListener("click", () => {

    level++;

    startGame();

});

startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", () => {

    level = 1;

    startGame();

});

function goHome() {
    window.location.href = "../index.html";
}