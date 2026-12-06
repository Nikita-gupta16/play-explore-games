const guessInput = document.getElementById("guessInput");

const guessBtn = document.getElementById("guessBtn");

const startBtn = document.getElementById("startBtn");

const nextBtn = document.getElementById("nextBtn");

const restartBtn = document.getElementById("restartBtn");

const message = document.getElementById("message");

const hint = document.getElementById("hint");

const levelText = document.getElementById("level");

const attemptsText = document.getElementById("attempts");

const scoreText = document.getElementById("score");

let secretNumber;

let attempts = 0;

let score = 0;

let level = 1;

let maxAttempts = 7;

let gameRunning = false;


// START GAME

function startGame() {

    secretNumber = Math.floor(Math.random() * 100) + 1;

    attempts = 0;

    gameRunning = true;

    guessInput.value = "";

    guessInput.disabled = false;

    guessBtn.disabled = false;

    guessBtn.hidden = false;

    attemptsText.textContent = attempts;

    levelText.textContent = level;

    scoreText.textContent = score;

    message.textContent = "Start guessing!";

    hint.textContent = `You have ${maxAttempts} attempts.`;

    startBtn.hidden = true;

    nextBtn.hidden = true;

    restartBtn.hidden = true;

    guessInput.focus();

}


// CHECK GUESS

function checkGuess() {

    if (!gameRunning) return;

    const guess = Number(guessInput.value);

    if (
        guessInput.value.trim() === "" ||
        !Number.isInteger(guess) ||
        guess < 1 ||
        guess > 100
    ) {

        message.textContent = "⚠️ Enter a number between 1 and 100!";

        return;

    }

    attempts++;

    attemptsText.textContent = attempts;

    if (guess === secretNumber) {

        score += Math.max(10, 100 - attempts * 10);

        scoreText.textContent = score;

        winGame();

    }

    else if (guess < secretNumber) {

        message.textContent = "📈 Too Low! Try a Higher Number.";

    }

    else {

        message.textContent = "📉 Too High! Try a Lower Number.";

    }

    hint.textContent =
        `Attempts remaining: ${maxAttempts - attempts}`;

    guessInput.value = "";

    if (attempts >= maxAttempts && gameRunning) {

        loseGame();

    }

    guessInput.focus();

}


// WIN GAME

function winGame() {

    gameRunning = false;

    guessInput.disabled = true;

    guessBtn.disabled = true;

    message.textContent = "🎉 Excellent! You Won!";

    hint.textContent = `Secret number was ${secretNumber}.`;

    nextBtn.hidden = false;

}


// LOSE GAME

function loseGame() {

    gameRunning = false;

    guessInput.disabled = true;

    guessBtn.disabled = true;

    message.textContent = "😢 Game Over!";

    hint.textContent = `The correct number was ${secretNumber}.`;

    restartBtn.hidden = false;

}


// NEXT LEVEL

nextBtn.addEventListener("click", function() {

    level++;

    maxAttempts = Math.max(3, 7 - level + 1);

    startGame();

});


// RESTART

restartBtn.addEventListener("click", function() {

    level = 1;

    score = 0;

    maxAttempts = 7;

    startGame();

});


// BUTTON EVENTS

startBtn.addEventListener("click", startGame);

guessBtn.addEventListener("click", checkGuess);


// ENTER KEY

guessInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        checkGuess();

    }

});


// BACK TO ARCADE

function goHome() {

    window.location.href = "../index.html";

}