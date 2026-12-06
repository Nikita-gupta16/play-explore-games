// ========================================
// 2048 NUMBER PUZZLE - GAME 7
// ========================================


// HTML ELEMENTS

const gameBoard = document.getElementById("gameBoard");

const scoreElement = document.getElementById("score");

const bestScoreElement = document.getElementById("bestScore");

const levelElement = document.getElementById("level");

const messageElement = document.getElementById("message");

const overlay = document.getElementById("overlay");

const overlayTitle = document.getElementById("overlayTitle");

const overlayMessage = document.getElementById("overlayMessage");

const startBtn = document.getElementById("startBtn");

const restartBtn = document.getElementById("restartBtn");

const restartGameBtn = document.getElementById("restartGameBtn");

const nextLevelBtn = document.getElementById("nextLevelBtn");

const overlayNextBtn = document.getElementById("overlayNextBtn");

const overlayRestartBtn = document.getElementById("overlayRestartBtn");

const controlButtons = document.querySelectorAll(".control-btn");


// ========================================
// GAME VARIABLES
// ========================================

const SIZE = 4;

const TARGET = 2048;

let board = [];

let score = 0;

let bestScore = Number(localStorage.getItem("2048BestScore")) || 0;

let level = 1;

let gameActive = false;

let gameWon = false;

let animationLocked = false;


// ========================================
// INITIALIZE BOARD
// ========================================

function initializeBoard() {

    board = Array.from(
        { length: SIZE },
        () => Array(SIZE).fill(0)
    );

    score = 0;

    gameWon = false;

    gameActive = true;

    animationLocked = false;

    addRandomTile();

    addRandomTile();

    updateDisplay();

    renderBoard();

    messageElement.textContent = "Make your first move!";

}


// ========================================
// ADD RANDOM TILE
// ========================================

function addRandomTile() {

    const emptyCells = [];

    for (let row = 0; row < SIZE; row++) {

        for (let col = 0; col < SIZE; col++) {

            if (board[row][col] === 0) {

                emptyCells.push({ row, col });

            }

        }

    }

    if (emptyCells.length === 0) return;

    const randomCell =
        emptyCells[Math.floor(Math.random() * emptyCells.length)];

    board[randomCell.row][randomCell.col] =
        Math.random() < 0.9 ? 2 : 4;

}


// ========================================
// RENDER BOARD
// ========================================

function renderBoard() {

    gameBoard.innerHTML = "";

    for (let row = 0; row < SIZE; row++) {

        for (let col = 0; col < SIZE; col++) {

            const value = board[row][col];

            const tile = document.createElement("div");

            tile.className = `tile tile-${value}`;

            tile.textContent = value === 0 ? "" : value;

            gameBoard.appendChild(tile);

        }

    }

}


// ========================================
// UPDATE DISPLAY
// ========================================

function updateDisplay() {

    scoreElement.textContent = score;

    bestScoreElement.textContent = bestScore;

    levelElement.textContent = level;

}


// ========================================
// MOVE LEFT
// ========================================

function moveLeft() {

    let moved = false;

    for (let row = 0; row < SIZE; row++) {

        const oldRow = [...board[row]];

        const newRow = slideAndMerge(board[row]);

        board[row] = newRow;

        if (oldRow.some((value, i) => value !== newRow[i])) {

            moved = true;

        }

    }

    return moved;

}


// ========================================
// SLIDE AND MERGE
// ========================================

function slideAndMerge(row) {

    // Remove zero values

    let filtered = row.filter(value => value !== 0);

    let newRow = [];

    for (let i = 0; i < filtered.length; i++) {

        if (

            filtered[i] === filtered[i + 1] &&

            i + 1 < filtered.length

        ) {

            const mergedValue = filtered[i] * 2;

            newRow.push(mergedValue);

            score += mergedValue;

            i++;

        } else {

            newRow.push(filtered[i]);

        }

    }

    while (newRow.length < SIZE) {

        newRow.push(0);

    }

    return newRow;

}


// ========================================
// MOVE RIGHT
// ========================================

function moveRight() {

    let moved = false;

    for (let row = 0; row < SIZE; row++) {

        const oldRow = [...board[row]];

        const reversed = [...board[row]].reverse();

        const newRow = slideAndMerge(reversed).reverse();

        board[row] = newRow;

        if (oldRow.some((value, i) => value !== newRow[i])) {

            moved = true;

        }

    }

    return moved;

}


// ========================================
// MOVE UP
// ========================================

function moveUp() {

    let moved = false;

    for (let col = 0; col < SIZE; col++) {

        const oldColumn = [];

        for (let row = 0; row < SIZE; row++) {

            oldColumn.push(board[row][col]);

        }

        const newColumn = slideAndMerge(oldColumn);

        for (let row = 0; row < SIZE; row++) {

            if (board[row][col] !== newColumn[row]) {

                moved = true;

            }

            board[row][col] = newColumn[row];

        }

    }

    return moved;

}


// ========================================
// MOVE DOWN
// ========================================

function moveDown() {

    let moved = false;

    for (let col = 0; col < SIZE; col++) {

        const oldColumn = [];

        for (let row = 0; row < SIZE; row++) {

            oldColumn.push(board[row][col]);

        }

        const newColumn =
            slideAndMerge(oldColumn.reverse()).reverse();

        for (let row = 0; row < SIZE; row++) {

            if (board[row][col] !== newColumn[row]) {

                moved = true;

            }

            board[row][col] = newColumn[row];

        }

    }

    return moved;

}


// ========================================
// HANDLE MOVEMENT
// ========================================

function handleMove(direction) {

    if (!gameActive || animationLocked) return;

    let moved = false;

    switch (direction) {

        case "left":

            moved = moveLeft();

            break;

        case "right":

            moved = moveRight();

            break;

        case "up":

            moved = moveUp();

            break;

        case "down":

            moved = moveDown();

            break;

    }


    // Do nothing if board does not change

    if (!moved) return;


    // Add new random tile

    addRandomTile();


    // Update best score

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("2048BestScore", bestScore);

    }


    updateDisplay();

    renderBoard();


    // Check win

    if (!gameWon && hasTarget()) {

        winGame();

        return;

    }


    // Check game over

    if (isGameOver()) {

        loseGame();

        return;

    }


    messageElement.textContent = "Keep merging! 🔥";

}


// ========================================
// CHECK TARGET
// ========================================

function hasTarget() {

    return board.some(row =>

        row.some(value => value >= TARGET)

    );

}


// ========================================
// CHECK GAME OVER
// ========================================

function isGameOver() {

    // Empty cells available

    for (let row = 0; row < SIZE; row++) {

        for (let col = 0; col < SIZE; col++) {

            if (board[row][col] === 0) {

                return false;

            }

        }

    }


    // Check horizontal matches

    for (let row = 0; row < SIZE; row++) {

        for (let col = 0; col < SIZE - 1; col++) {

            if (board[row][col] === board[row][col + 1]) {

                return false;

            }

        }

    }


    // Check vertical matches

    for (let row = 0; row < SIZE - 1; row++) {

        for (let col = 0; col < SIZE; col++) {

            if (board[row][col] === board[row + 1][col]) {

                return false;

            }

        }

    }

    return true;

}


// ========================================
// WIN GAME
// ========================================

function winGame() {

    gameActive = false;

    gameWon = true;

    messageElement.textContent = "🏆 Level Completed!";


    overlayTitle.textContent = "🎉 AMAZING!";

    overlayMessage.textContent =
        `You reached 2048! Your score is ${score}.`;

    startBtn.hidden = true;

    overlayNextBtn.hidden = false;

    overlayRestartBtn.hidden = true;

    overlay.style.display = "flex";

    nextLevelBtn.hidden = false;

}


// ========================================
// GAME OVER
// ========================================

function loseGame() {

    gameActive = false;

    messageElement.textContent = "💥 No More Moves!";

    overlayTitle.textContent = "GAME OVER!";

    overlayMessage.textContent =
        `No more moves available. Your final score is ${score}.`;

    startBtn.hidden = true;

    overlayNextBtn.hidden = true;

    overlayRestartBtn.hidden = false;

    overlay.style.display = "flex";

    nextLevelBtn.hidden = true;

}


// ========================================
// START GAME
// ========================================

function startGame() {

    overlay.style.display = "none";

    initializeBoard();

}


// ========================================
// RESTART GAME
// ========================================

function restartGame() {

    overlay.style.display = "none";

    nextLevelBtn.hidden = true;

    initializeBoard();

}


// ========================================
// NEXT LEVEL
// ========================================

function nextLevel() {

    level++;

    TARGET;

    overlay.style.display = "none";

    nextLevelBtn.hidden = true;

    initializeBoard();

    messageElement.textContent =
        `🔥 Level ${level}: Reach 2048 again!`;

}


// ========================================
// KEYBOARD CONTROLS
// ========================================

document.addEventListener("keydown", function(event) {

    const directions = {

        ArrowLeft: "left",

        ArrowRight: "right",

        ArrowUp: "up",

        ArrowDown: "down"

    };

    if (directions[event.key]) {

        event.preventDefault();

        handleMove(directions[event.key]);

    }

});


// ========================================
// MOBILE CONTROLS
// ========================================

controlButtons.forEach(button => {

    button.addEventListener("click", function() {

        const direction = button.dataset.direction;

        handleMove(direction);

    });

});


// ========================================
// BUTTON EVENTS
// ========================================

startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", restartGame);

restartGameBtn.addEventListener("click", restartGame);

nextLevelBtn.addEventListener("click", nextLevel);

overlayNextBtn.addEventListener("click", nextLevel);

overlayRestartBtn.addEventListener("click", restartGame);


// ========================================
// INITIALIZE
// ========================================

updateDisplay();

overlay.style.display = "flex";

gameActive = false;