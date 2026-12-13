'use strict';

const HUMAN = 'X';
const COMPUTER = 'O';
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

// Returns the completed line, or undefined if nobody has three in a row.
function winningLine(board) {
  return LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
}

// Minimax score from the computer's point of view. Adding depth makes it
// prefer quicker wins and slower losses.
function score(board, player, depth) {
  const line = winningLine(board);
  if (line) return board[line[0]] === COMPUTER ? 10 - depth : depth - 10;
  if (board.every(Boolean)) return 0;

  const scores = [];
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = player;
    scores.push(score(board, player === COMPUTER ? HUMAN : COMPUTER, depth + 1));
    board[i] = '';
  }
  return player === COMPUTER ? Math.max(...scores) : Math.min(...scores);
}

function bestMove(board) {
  let best = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = COMPUTER;
    const value = score(board, HUMAN, 1);
    board[i] = '';
    if (value > best) {
      best = value;
      move = i;
    }
  }
  return move;
}

const statusEl = document.getElementById('status');
const boardEl = document.getElementById('board');
let board;
let over;

const cells = Array.from({ length: 9 }, (_, i) => {
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.addEventListener('click', () => play(i));
  boardEl.appendChild(cell);
  return cell;
});

function render() {
  const line = winningLine(board);
  over = Boolean(line) || board.every(Boolean);

  cells.forEach((cell, i) => {
    cell.textContent = board[i];
    cell.disabled = over || Boolean(board[i]);
    cell.className = line && line.includes(i) ? 'win' : '';
    cell.setAttribute('aria-label', `Square ${i + 1}: ${board[i] || 'empty'}`);
  });

  if (line) statusEl.textContent = board[line[0]] === HUMAN ? 'You win!' : 'Computer wins.';
  else if (over) statusEl.textContent = "It's a draw.";
  else statusEl.textContent = 'Your turn.';
}

function play(i) {
  if (over || board[i]) return;
  board[i] = HUMAN;
  if (!winningLine(board) && !board.every(Boolean)) {
    board[bestMove(board)] = COMPUTER;
  }
  render();
}

function newGame() {
  board = Array(9).fill('');
  render();
}

document.getElementById('restart').addEventListener('click', newGame);
newGame();
