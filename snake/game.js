const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const messageEl = document.getElementById('message');

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const STEP_MS = 100;

let snake;
let direction;
let nextDirection;
let food;
let score;
let gameOver;
let lastStepTime;

function resetGame() {
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = direction;
  score = 0;
  gameOver = false;
  lastStepTime = 0;
  placeFood();
  scoreEl.textContent = 'Score: 0';
  messageEl.textContent = '';
}

function placeFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * TILE_COUNT),
      y: Math.floor(Math.random() * TILE_COUNT),
    };
  } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
  food = newFood;
}

function isOpposite(a, b) {
  return a.x === -b.x && a.y === -b.y;
}

document.addEventListener('keydown', (e) => {
  if (gameOver && e.code === 'Space') {
    resetGame();
    return;
  }

  let proposed = null;
  switch (e.key) {
    case 'ArrowUp':
      proposed = { x: 0, y: -1 };
      break;
    case 'ArrowDown':
      proposed = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
      proposed = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
      proposed = { x: 1, y: 0 };
      break;
    default:
      return;
  }

  e.preventDefault();
  if (!isOpposite(proposed, direction)) {
    nextDirection = proposed;
  }
});

function update() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  const hitWall = head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT;
  const hitSelf = snake.some(segment => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    gameOver = true;
    messageEl.textContent = 'Game Over! Press Space to restart';
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 1;
    scoreEl.textContent = 'Score: ' + score;
    placeFood();
  } else {
    snake.pop();
  }
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#4caf50';
  snake.forEach((segment, i) => {
    ctx.fillStyle = i === 0 ? '#8bc34a' : '#4caf50';
    ctx.fillRect(
      segment.x * GRID_SIZE,
      segment.y * GRID_SIZE,
      GRID_SIZE - 1,
      GRID_SIZE - 1
    );
  });

  ctx.fillStyle = '#e53935';
  ctx.fillRect(
    food.x * GRID_SIZE,
    food.y * GRID_SIZE,
    GRID_SIZE - 1,
    GRID_SIZE - 1
  );
}

function loop(timestamp) {
  if (!gameOver) {
    if (timestamp - lastStepTime >= STEP_MS) {
      lastStepTime = timestamp;
      update();
      draw();
    }
  }
  requestAnimationFrame(loop);
}

resetGame();
draw();
requestAnimationFrame(loop);
