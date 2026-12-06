// =====================================
// TIC TAC TOE - GAME 6
// =====================================


// HTML ELEMENTS

const cells = document.querySelectorAll(".cell");

const turnText = document.getElementById("turnText");

const resultText = document.getElementById("resultText");

const scoreXElement = document.getElementById("scoreX");

const scoreOElement = document.getElementById("scoreO");

const drawScoreElement = document.getElementById("drawScore");

const overlay = document.getElementById("overlay");

const overlayTitle = document.getElementById("overlayTitle");

const overlayMessage = document.getElementById("overlayMessage");

const startBtn = document.getElementById("startBtn");

const restartBtn = document.getElementById("restartBtn");

const nextRoundBtn = document.getElementById("nextRoundBtn");

const resetScoreBtn = document.getElementById("resetScoreBtn");


// =====================================
// GAME VARIABLES
// =====================================

let currentPlayer = "X";

let gameActive = false;

let gameBoard = ["", "", "", "", "", "", "", "", ""];

let scores = {

    X: Number(localStorage.getItem("ticTacToeScoreX")) || 0,

    O: Number(localStorage.getItem("ticTacToeScoreO")) || 0,

    draw: Number(localStorage.getItem("ticTacToeDraw")) || 0

};


// =====================================
// WINNING COMBINATIONS
// =====================================

const winningConditions = [

    [0, 1, 2],

    [3, 4, 5],

    [6, 7, 8],

    [0, 3, 6],

    [1, 4, 7],

    [2, 5, 8],

    [0, 4, 8],

    [2, 4, 6]

];


// =====================================
// UPDATE SCORE
// =====================================

function updateScore() {

    scoreXElement.textContent = scores.X;

    scoreOElement.textContent = scores.O;

    drawScoreElement.textContent = scores.draw;

    localStorage.setItem("ticTacToeScoreX", scores.X);

    localStorage.setItem("ticTacToeScoreO", scores.O);

    localStorage.setItem("ticTacToeDraw", scores.draw);

}


// =====================================
// UPDATE TURN
// =====================================

function updateTurn() {

    turnText.textContent =
        `Player ${currentPlayer}'s Turn`;

    if (currentPlayer === "X") {

        turnText.style.color = "#22d3ee";

    } else {

        turnText.style.color = "#f472b6";

    }

}


// =====================================
// START GAME
// =====================================

function startGame() {

    overlay.style.display = "none";

    gameActive = true;

    resetBoard();

    resultText.textContent = "Let's Play!";

}


// =====================================
// RESET BOARD
// =====================================

function resetBoard() {

    gameBoard = ["", "", "", "", "", "", "", "", ""];

    currentPlayer = "X";

    gameActive = true;

    cells.forEach(cell => {

        cell.textContent = "";

        cell.classList.remove("x", "o", "winner");

        cell.disabled = false;

    });

    updateTurn();

    resultText.textContent = "Game Started!";

    nextRoundBtn.hidden = true;

}


// =====================================
// CELL CLICK
// =====================================

function handleCellClick(event) {

    const clickedCell = event.target;

    const index = Number(clickedCell.dataset.index);


    // Check game conditions

    if (

        !gameActive ||

        gameBoard[index] !== ""

    ) {

        return;

    }


    // Place symbol

    gameBoard[index] = currentPlayer;

    clickedCell.textContent = currentPlayer;


    // Add player color

    clickedCell.classList.add(

        currentPlayer.toLowerCase()

    );


    clickedCell.disabled = true;


    // Check winner

    checkWinner();

}


// =====================================
// CHECK WINNER
// =====================================

function checkWinner() {

    let roundWon = false;

    let winningCombination = null;


    for (let combination of winningConditions) {

        const [a, b, c] = combination;


        if (

            gameBoard[a] !== "" &&

            gameBoard[a] === gameBoard[b] &&

            gameBoard[b] === gameBoard[c]

        ) {

            roundWon = true;

            winningCombination = combination;

            break;

        }

    }


    // PLAYER WINS

    if (roundWon) {

        gameActive = false;

        scores[currentPlayer]++;

        updateScore();


        // Highlight winning cells

        winningCombination.forEach(index => {

            cells[index].classList.add("winner");

        });


        resultText.textContent =
            `🏆 Player ${currentPlayer} Wins!`;


        turnText.textContent =
            `Player ${currentPlayer} is the Winner!`;


        showNextRound();

        return;

    }


    // CHECK DRAW

    if (!gameBoard.includes("")) {

        gameActive = false;

        scores.draw++;

        updateScore();


        resultText.textContent = "🤝 It's a Draw!";

        turnText.textContent = "Nobody Wins!";


        showNextRound();

        return;

    }


    // SWITCH PLAYER

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    updateTurn();

}


// =====================================
// NEXT ROUND
// =====================================

function showNextRound() {

    cells.forEach(cell => {

        cell.disabled = true;

    });

    nextRoundBtn.hidden = false;

}


// =====================================
// RESTART ROUND
// =====================================

function nextRound() {

    resetBoard();

}


// =====================================
// RESTART GAME
// =====================================

function restartGame() {

    resetBoard();

    resultText.textContent = "New Game Started!";

}


// =====================================
// RESET SCORE
// =====================================

function resetScore() {

    scores = {

        X: 0,

        O: 0,

        draw: 0

    };

    updateScore();

    restartGame();

    resultText.textContent = "Scores Reset!";

}


// =====================================
// BUTTON EVENTS
// =====================================

cells.forEach(cell => {

    cell.addEventListener("click", handleCellClick);

});


startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", restartGame);

nextRoundBtn.addEventListener("click", nextRound);

resetScoreBtn.addEventListener("click", resetScore);


// =====================================
// INITIALIZE
// =====================================

updateScore();

overlay.style.display = "flex";

gameActive = false;