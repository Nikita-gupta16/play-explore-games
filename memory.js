// MEMORY GAME

const gameBoard = document.getElementById("gameBoard");

const scoreElement = document.getElementById("score");
const movesElement = document.getElementById("moves");
const timerElement = document.getElementById("timer");
const bestScoreElement = document.getElementById("bestScore");
const levelElement = document.getElementById("level");

const progressBar = document.getElementById("progressBar");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startBtn = document.getElementById("startBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const restartBtn = document.getElementById("restartBtn");
const overlayRestartBtn = document.getElementById("overlayRestartBtn");


// GAME DATA

const emojis = [
    "🍎", "🍌", "🍇", "🍉",
    "🍓", "🍒", "🍍", "🥝",
    "🚀", "🎮", "⚽", "🎯"
];

let level = 1;
let score = 0;
let moves = 0;
let timeLeft = 90;

let firstCard = null;
let secondCard = null;

let lockBoard = false;
let gameStarted = false;
let gameFinished = false;

let matchedPairs = 0;
let totalPairs = 8;

let timerInterval = null;

let bestScore =
    Number(localStorage.getItem("memoryBestScore")) || 0;

bestScoreElement.textContent = bestScore;


// SHUFFLE CARDS

function shuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];

    }

    return array;

}


// UPDATE DISPLAY

function updateDisplay() {

    scoreElement.textContent = score;

    movesElement.textContent = moves;

    timerElement.textContent = timeLeft;

    levelElement.textContent = level;

    bestScoreElement.textContent = bestScore;

    progressBar.style.width =
        (matchedPairs / totalPairs * 100) + "%";

}


// CREATE GAME

function createGame() {

    clearInterval(timerInterval);

    gameBoard.innerHTML = "";

    firstCard = null;
    secondCard = null;

    lockBoard = false;
    gameStarted = false;
    gameFinished = false;

    matchedPairs = 0;
    moves = 0;
    score = 0;

    totalPairs = Math.min(7 + level, emojis.length);

    timeLeft = Math.max(40, 100 - (level - 1) * 10);

    const selectedEmojis = emojis.slice(0, totalPairs);

    const cards = shuffle([
        ...selectedEmojis,
        ...selectedEmojis
    ]);

    // Adjust grid for different levels

    const columns = totalPairs <= 8 ? 4 : 5;

    gameBoard.style.gridTemplateColumns =
        `repeat(${columns}, 1fr)`;

    cards.forEach((emoji, index) => {

        const card = document.createElement("button");

        card.classList.add("memory-card");

        card.dataset.emoji = emoji;

        card.dataset.index = index;

        card.setAttribute("aria-label", "Hidden memory card");

        card.innerHTML = `
            <span class="card-content">${emoji}</span>
        `;

        card.addEventListener("click", () => flipCard(card));

        gameBoard.appendChild(card);

    });

    updateDisplay();

}


// FLIP CARD

function flipCard(card) {

    if (
        !gameStarted ||
        gameFinished ||
        lockBoard ||
        card.classList.contains("flipped") ||
        card.classList.contains("matched")
    ) {
        return;
    }

    // Start timer on first card click

    if (!gameStarted) {
        return;
    }

    card.classList.add("flipped");

    if (!firstCard) {

        firstCard = card;

        return;

    }

    secondCard = card;

    moves++;

    updateDisplay();

    checkMatch();

}


// CHECK MATCH

function checkMatch() {

    const isMatch =
        firstCard.dataset.emoji === secondCard.dataset.emoji;

    if (isMatch) {

        firstCard.classList.add("matched");

        secondCard.classList.add("matched");

        matchedPairs++;

        score += 100;

        firstCard = null;
        secondCard = null;

        updateDisplay();

        if (matchedPairs === totalPairs) {

            winGame();

        }

    } else {

        lockBoard = true;

        setTimeout(() => {

            firstCard.classList.remove("flipped");

            secondCard.classList.remove("flipped");

            firstCard = null;
            secondCard = null;

            lockBoard = false;

        }, 900);

    }

}


// START TIMER

function startTimer() {

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {

        if (!gameStarted || gameFinished) {
            return;
        }

        timeLeft--;

        updateDisplay();

        if (timeLeft <= 0) {

            loseGame();

        }

    }, 1000);

}


// START GAME

function startGame() {

    if (gameFinished) {
        createGame();
    }

    gameStarted = true;

    overlay.style.display = "none";

    startBtn.hidden = true;

    startTimer();

}


// WIN GAME

function winGame() {

    gameFinished = true;

    gameStarted = false;

    clearInterval(timerInterval);

    const timeBonus = timeLeft * 5;

    score += timeBonus;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("memoryBestScore", bestScore);

    }

    updateDisplay();

    overlayTitle.textContent = "🏆 Level Completed!";

    overlayMessage.textContent =
        `Amazing! You matched all ${totalPairs} pairs. Your score is ${score}.`;

    startBtn.hidden = true;

    nextLevelBtn.hidden = false;

    overlayRestartBtn.hidden = false;

    overlay.style.display = "flex";

}


// LOSE GAME

function loseGame() {

    gameFinished = true;

    gameStarted = false;

    clearInterval(timerInterval);

    overlayTitle.textContent = "⏰ Time's Up!";

    overlayMessage.textContent =
        `You matched ${matchedPairs} out of ${totalPairs} pairs. Try again!`;

    startBtn.hidden = true;

    nextLevelBtn.hidden = true;

    overlayRestartBtn.hidden = false;

    overlay.style.display = "flex";

}


// NEXT LEVEL

function nextLevel() {

    level++;

    createGame();

    startBtn.hidden = false;

    nextLevelBtn.hidden = true;

    overlayRestartBtn.hidden = false;

    overlayTitle.textContent = `🧠 Level ${level}`;

    overlayMessage.textContent =
        "Find all matching pairs before time runs out!";

    overlay.style.display = "flex";

}


// RESTART GAME

function restartGame() {

    createGame();

    startBtn.hidden = false;

    nextLevelBtn.hidden = true;

    overlayRestartBtn.hidden = false;

    overlayTitle.textContent = "🧠 Memory Match";

    overlayMessage.textContent =
        "Find all matching cards before time runs out!";

    overlay.style.display = "flex";

}


// BUTTON EVENTS

startBtn.addEventListener("click", startGame);

nextLevelBtn.addEventListener("click", nextLevel);

restartBtn.addEventListener("click", restartGame);

overlayRestartBtn.addEventListener("click", restartGame);


// INITIALIZE

createGame();

overlay.style.display = "flex";