// ===================================
// WHACK A MOLE - GAME 8
// ===================================

// HTML ELEMENTS

const holes = document.querySelectorAll(".hole");

const scoreElement = document.getElementById("score");
const timerElement = document.getElementById("timer");
const bestScoreElement = document.getElementById("bestScore");

const levelElement = document.getElementById("level");
const levelMessage = document.getElementById("levelMessage");
const resultElement = document.getElementById("result");

const playBtn = document.getElementById("playBtn");
const restartBtn = document.getElementById("restartBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");

const overlay = document.getElementById("overlay");

const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const overlayStartBtn = document.getElementById("overlayStartBtn");
const overlayNextBtn = document.getElementById("overlayNextBtn");
const overlayRestartBtn = document.getElementById("overlayRestartBtn");


// GAME VARIABLES

let score = 0;
let timeLeft = 30;
let level = 1;

let bestScore =
    Number(localStorage.getItem("moleBestScore")) || 0;

let currentHole = -1;

let gameActive = false;

let timerInterval = null;
let moleInterval = null;

let moleSpeed = 900;


// LEVEL TARGETS

const levels = [
    { target: 100, speed: 900 },
    { target: 150, speed: 700 },
    { target: 200, speed: 500 }
];


// UPDATE DISPLAY

function updateDisplay() {

    scoreElement.textContent = score;

    timerElement.textContent = timeLeft;

    bestScoreElement.textContent = bestScore;

    levelElement.textContent = `🎯 Level ${level}`;

}


// SHOW MOLE

function showMole() {

    if (!gameActive) return;

    holes.forEach(hole => {

        hole.classList.remove("active");

        hole.innerHTML = "";

    });

    let randomIndex;

    do {

        randomIndex = Math.floor(Math.random() * holes.length);

    } while (randomIndex === currentHole && holes.length > 1);

    currentHole = randomIndex;

    const mole = document.createElement("span");

    mole.className = "mole";

    mole.textContent = "🐹";

    holes[randomIndex].appendChild(mole);

    holes[randomIndex].classList.add("active");

}


// CLICK MOLE

function hitMole(index) {

    if (!gameActive) return;

    if (index !== currentHole) return;

    if (!holes[index].classList.contains("active")) return;

    score += 10;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("moleBestScore", bestScore);

    }

    updateDisplay();

    resultElement.textContent = "🎉 Great Hit! +10";

    currentHole = -1;

    holes[index].classList.remove("active");

    holes[index].innerHTML = "";

    if (score >= levels[level - 1].target) {

        winGame();

    }

}


// START MOLE MOVEMENT

function startMoleMovement() {

    clearInterval(moleInterval);

    moleInterval = setInterval(showMole, moleSpeed);

    showMole();

}


// START TIMER

function startTimer() {

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {

        timeLeft--;

        updateDisplay();

        if (timeLeft <= 0) {

            endGame();

        }

    }, 1000);

}


// START GAME

function startGame() {

    clearInterval(timerInterval);

    clearInterval(moleInterval);

    score = 0;

    timeLeft = 30;

    moleSpeed = levels[level - 1].speed;

    gameActive = true;

    currentHole = -1;

    holes.forEach(hole => {

        hole.classList.remove("active");

        hole.innerHTML = "";

    });

    overlay.style.display = "none";

    nextLevelBtn.hidden = true;

    playBtn.hidden = true;

    levelMessage.textContent =
        `Target: ${levels[level - 1].target} points`;

    resultElement.textContent = "Catch the moles!";

    updateDisplay();

    startMoleMovement();

    startTimer();

}


// WIN GAME

function winGame() {

    gameActive = false;

    clearInterval(timerInterval);

    clearInterval(moleInterval);

    holes.forEach(hole => {

        hole.classList.remove("active");

    });

    resultElement.textContent = "🏆 Level Completed!";

    if (level < levels.length) {

        overlayTitle.textContent = "🎉 YOU WON!";

        overlayMessage.textContent =
            `Amazing! You completed Level ${level}.`;

        overlayNextBtn.hidden = false;

        overlayRestartBtn.hidden = true;

    } else {

        overlayTitle.textContent = "👑 GAME CHAMPION!";

        overlayMessage.textContent =
            "Congratulations! You completed all 3 levels!";

        overlayNextBtn.hidden = true;

        overlayRestartBtn.hidden = false;

    }

    overlayStartBtn.hidden = true;

    overlay.style.display = "flex";

    nextLevelBtn.hidden = level >= levels.length;

}


// GAME OVER

function endGame() {

    gameActive = false;

    clearInterval(timerInterval);

    clearInterval(moleInterval);

    holes.forEach(hole => {

        hole.classList.remove("active");

    });

    resultElement.textContent = "⏰ Time Over!";

    overlayTitle.textContent = "💥 GAME OVER!";

    overlayMessage.textContent =
        `Your score: ${score}. Target: ${levels[level - 1].target}. Try again!`;

    overlayStartBtn.hidden = true;

    overlayNextBtn.hidden = true;

    overlayRestartBtn.hidden = false;

    overlay.style.display = "flex";

    nextLevelBtn.hidden = true;

}


// NEXT LEVEL

function nextLevel() {

    if (level < levels.length) {

        level++;

        startGame();

    }

}


// RESTART

function restartGame() {

    startGame();

}


// BUTTON EVENTS

playBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", restartGame);

restartGameBtn = restartGame;

nextLevelBtn.addEventListener("click", nextLevel);

overlayStartBtn.addEventListener("click", startGame);

overlayNextBtn.addEventListener("click", nextLevel);

overlayRestartBtn.addEventListener("click", restartGame);


// MOLE CLICK EVENTS

holes.forEach((hole, index) => {

    hole.addEventListener("click", () => {

        hitMole(index);

    });

});


// INITIALIZE

updateDisplay();

overlay.style.display = "flex";

gameActive = false;