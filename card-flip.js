// CARD FLIP GAME

const gameBoard = document.getElementById("gameBoard");

const scoreElement = document.getElementById("score");
const movesElement = document.getElementById("moves");
const timerElement = document.getElementById("timer");
const bestScoreElement = document.getElementById("bestScore");
const levelElement = document.getElementById("level");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startBtn = document.getElementById("startBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const restartBtn = document.getElementById("restartBtn");
const overlayRestartBtn = document.getElementById("overlayRestartBtn");


// GAME DATA

const symbols = [
    "🍎", "🍌", "🍇", "🍉",
    "🍓", "🍒", "🚀", "🎮",
    "⚽", "🎯", "🌟", "💎"
];

let level = 1;
let score = 0;
let moves = 0;
let timeLeft = 60;

let firstCard = null;
let secondCard = null;

let matchedPairs = 0;
let totalPairs = 4;

let lockBoard = false;
let gameStarted = false;
let gameFinished = false;

let timerInterval = null;

let bestScore =
    Number(localStorage.getItem("cardFlipBestScore")) || 0;

bestScoreElement.textContent = bestScore;


// SHUFFLE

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

}


// CREATE GAME

function createGame() {

    clearInterval(timerInterval);

    gameBoard.innerHTML = "";

    firstCard = null;
    secondCard = null;

    matchedPairs = 0;

    moves = 0;
    score = 0;

    lockBoard = false;
    gameStarted = false;
    gameFinished = false;

    totalPairs = Math.min(3 + level, symbols.length);

    timeLeft = Math.max(30, 75 - (level - 1) * 7);

    const selectedSymbols = symbols.slice(0, totalPairs);

    const cards = shuffle([
        ...selectedSymbols,
        ...selectedSymbols
    ]);

    const columns = totalPairs <= 4 ? 4 : 6;

    gameBoard.style.gridTemplateColumns =
        `repeat(${columns}, 1fr)`;

    cards.forEach((symbol, index) => {

        const card = document.createElement("div");

        card.classList.add("card");

        card.dataset.symbol = symbol;

        card.dataset.index = index;

        card.innerHTML = `

            <div class="card-inner">

                <div class="card-front">
                    ❓
                </div>

                <div class="card-back">
                    ${symbol}
                </div>

            </div>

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
        card === firstCard ||
        card.classList.contains("flipped") ||
        card.classList.contains("matched")
    ) {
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

    const match =
        firstCard.dataset.symbol === secondCard.dataset.symbol;

    if (match) {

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


// TIMER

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

    gameStarted = true;

    gameFinished = false;

    overlay.style.display = "none";

    startBtn.hidden = true;

    startTimer();

}


// WIN GAME

function winGame() {

    gameFinished = true;

    gameStarted = false;

    clearInterval(timerInterval);

    score += timeLeft * 5;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("cardFlipBestScore", bestScore);

    }

    updateDisplay();

    overlayTitle.textContent = "🏆 Level Completed!";

    overlayMessage.textContent =
        `Excellent! You matched all ${totalPairs} pairs. Your score is ${score}.`;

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

    overlayTitle.textContent = `🃏 Level ${level}`;

    overlayMessage.textContent =
        "Find all matching cards before time runs out!";

    overlay.style.display = "flex";

}


// RESTART

function restartGame() {

    createGame();

    startBtn.hidden = false;

    nextLevelBtn.hidden = true;

    overlayRestartBtn.hidden = false;

    overlayTitle.textContent = "🃏 Card Flip Challenge";

    overlayMessage.textContent =
        "Match all the cards before time runs out!";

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