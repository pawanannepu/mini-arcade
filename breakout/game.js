"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const PADDLE = {
  width: 92,
  height: 12,
  y: HEIGHT - 38,
  speed: 460,
  x: (WIDTH - 92) / 2
};

const BALL = {
  radius: 8,
  speed: 390,
  x: WIDTH / 2,
  y: PADDLE.y - 8,
  vx: 0,
  vy: 0,
  stuck: true
};

const BRICK = {
  rows: 5,
  cols: 9,
  height: 24,
  gap: 8,
  top: 78,
  side: 30
};
BRICK.width = (WIDTH - BRICK.side * 2 - BRICK.gap * (BRICK.cols - 1)) / BRICK.cols;

const ROW_COLORS = ["#ef476f", "#f78c3d", "#ffd166", "#06d6a0", "#4cc9f0"];

const keys = { left: false, right: false };

let bricks = [];
let score = 0;
let lives = 3;
let state = "ready";

function buildBricks() {
  bricks = [];
  for (let row = 0; row < BRICK.rows; row++) {
    for (let col = 0; col < BRICK.cols; col++) {
      bricks.push({
        x: BRICK.side + col * (BRICK.width + BRICK.gap),
        y: BRICK.top + row * (BRICK.height + BRICK.gap),
        color: ROW_COLORS[row],
        alive: true
      });
    }
  }
}

function resetBall() {
  BALL.stuck = true;
  BALL.vx = 0;
  BALL.vy = 0;
  BALL.x = PADDLE.x + PADDLE.width / 2;
  BALL.y = PADDLE.y - BALL.radius;
}

function newGame() {
  score = 0;
  lives = 3;
  PADDLE.x = (WIDTH - PADDLE.width) / 2;
  buildBricks();
  resetBall();
  state = "ready";
}

function launchBall() {
  if (state === "over" || state === "won") {
    newGame();
    return;
  }
  if (!BALL.stuck) return;
  const angle = (Math.random() * 0.5 - 0.25) * Math.PI;
  BALL.vx = BALL.speed * Math.sin(angle);
  BALL.vy = -BALL.speed * Math.cos(angle);
  BALL.stuck = false;
  state = "playing";
}

function movePaddle(dx) {
  PADDLE.x += dx;
  if (PADDLE.x < 0) PADDLE.x = 0;
  if (PADDLE.x + PADDLE.width > WIDTH) PADDLE.x = WIDTH - PADDLE.width;
}

function circleHitsRect(cx, cy, radius, rect) {
  const nearestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy <= radius * radius;
}

function update(dt) {
  if (keys.left) movePaddle(-PADDLE.speed * dt);
  if (keys.right) movePaddle(PADDLE.speed * dt);

  if (BALL.stuck) {
    BALL.x = PADDLE.x + PADDLE.width / 2;
    BALL.y = PADDLE.y - BALL.radius;
    return;
  }

  const prevX = BALL.x;
  const prevY = BALL.y;

  BALL.x += BALL.vx * dt;
  BALL.y += BALL.vy * dt;

  if (BALL.x - BALL.radius < 0) {
    BALL.x = BALL.radius;
    BALL.vx = Math.abs(BALL.vx);
  } else if (BALL.x + BALL.radius > WIDTH) {
    BALL.x = WIDTH - BALL.radius;
    BALL.vx = -Math.abs(BALL.vx);
  }

  if (BALL.y - BALL.radius < 0) {
    BALL.y = BALL.radius;
    BALL.vy = Math.abs(BALL.vy);
  }

  if (BALL.vy > 0 && circleHitsRect(BALL.x, BALL.y, BALL.radius, {
    x: PADDLE.x,
    y: PADDLE.y,
    width: PADDLE.width,
    height: PADDLE.height
  })) {
    BALL.y = PADDLE.y - BALL.radius;
    const hit = (BALL.x - (PADDLE.x + PADDLE.width / 2)) / (PADDLE.width / 2);
    const clamped = Math.max(-1, Math.min(1, hit));
    const angle = clamped * (Math.PI / 3);
    const speed = Math.min(BALL.speed + score * 0.35, 620);
    BALL.vx = speed * Math.sin(angle);
    BALL.vy = -speed * Math.cos(angle);
  }

  for (const brick of bricks) {
    if (!brick.alive) continue;
    const rect = { x: brick.x, y: brick.y, width: BRICK.width, height: BRICK.height };
    if (!circleHitsRect(BALL.x, BALL.y, BALL.radius, rect)) continue;

    brick.alive = false;
    score += 10;

    const wasAbove = prevY + BALL.radius <= brick.y;
    const wasBelow = prevY - BALL.radius >= brick.y + BRICK.height;
    const wasLeft = prevX + BALL.radius <= brick.x;
    const wasRight = prevX - BALL.radius >= brick.x + BRICK.width;

    if (wasAbove) {
      BALL.y = brick.y - BALL.radius;
      BALL.vy = -Math.abs(BALL.vy);
    } else if (wasBelow) {
      BALL.y = brick.y + BRICK.height + BALL.radius;
      BALL.vy = Math.abs(BALL.vy);
    } else if (wasLeft) {
      BALL.x = brick.x - BALL.radius;
      BALL.vx = -Math.abs(BALL.vx);
    } else if (wasRight) {
      BALL.x = brick.x + BRICK.width + BALL.radius;
      BALL.vx = Math.abs(BALL.vx);
    } else {
      BALL.vy = -BALL.vy;
    }
    break;
  }

  if (bricks.every((brick) => !brick.alive)) {
    state = "won";
    BALL.stuck = true;
    return;
  }

  if (BALL.y - BALL.radius > HEIGHT) {
    lives -= 1;
    if (lives <= 0) {
      state = "over";
      BALL.stuck = true;
    } else {
      resetBall();
      state = "ready";
    }
  }
}

function drawBrick(brick) {
  ctx.fillStyle = brick.color;
  ctx.fillRect(brick.x, brick.y, BRICK.width, BRICK.height);
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(brick.x, brick.y, BRICK.width, 4);
}

function drawCenteredText(lines) {
  ctx.fillStyle = "rgba(5, 8, 12, 0.72)";
  ctx.fillRect(0, HEIGHT / 2 - 72, WIDTH, 144);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, index) => {
    ctx.fillStyle = line.color || "#e8ecf1";
    ctx.font = line.font || "20px system-ui, sans-serif";
    const offset = (index - (lines.length - 1) / 2) * 34;
    ctx.fillText(line.text, WIDTH / 2, HEIGHT / 2 + offset);
  });
}

function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  for (const brick of bricks) {
    if (brick.alive) drawBrick(brick);
  }

  ctx.fillStyle = "#e8ecf1";
  ctx.fillRect(PADDLE.x, PADDLE.y, PADDLE.width, PADDLE.height);

  ctx.beginPath();
  ctx.arc(BALL.x, BALL.y, BALL.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166";
  ctx.fill();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#e8ecf1";
  ctx.font = "18px system-ui, sans-serif";
  ctx.fillText("Score: " + score, 16, 16);

  ctx.textAlign = "right";
  ctx.fillText("Lives: " + lives, WIDTH - 16, 16);

  if (state === "ready") {
    drawCenteredText([
      { text: "Breakout", font: "bold 32px system-ui, sans-serif" },
      { text: "Click or press Space to launch", font: "18px system-ui, sans-serif", color: "#9aa7b5" }
    ]);
  } else if (state === "over") {
    drawCenteredText([
      { text: "Game Over", font: "bold 32px system-ui, sans-serif" },
      { text: "Score: " + score, font: "20px system-ui, sans-serif" },
      { text: "Press Enter to restart", font: "18px system-ui, sans-serif", color: "#9aa7b5" }
    ]);
  } else if (state === "won") {
    drawCenteredText([
      { text: "You Win!", font: "bold 32px system-ui, sans-serif" },
      { text: "Score: " + score, font: "20px system-ui, sans-serif" },
      { text: "Press Enter to play again", font: "18px system-ui, sans-serif", color: "#9aa7b5" }
    ]);
  }
}

function setPaddleFromClientX(clientX) {
  const rect = canvas.getBoundingClientRect();
  const scale = WIDTH / rect.width;
  const x = (clientX - rect.left) * scale;
  PADDLE.x = Math.max(0, Math.min(WIDTH - PADDLE.width, x - PADDLE.width / 2));
}

canvas.addEventListener("mousemove", (event) => {
  setPaddleFromClientX(event.clientX);
});

canvas.addEventListener("click", () => {
  launchBall();
});

canvas.addEventListener("touchmove", (event) => {
  event.preventDefault();
  if (event.touches.length > 0) {
    setPaddleFromClientX(event.touches[0].clientX);
  }
}, { passive: false });

canvas.addEventListener("touchstart", (event) => {
  if (event.touches.length > 0) {
    setPaddleFromClientX(event.touches[0].clientX);
  }
  launchBall();
});

document.addEventListener("keydown", (event) => {
  if (event.code === "ArrowLeft") {
    keys.left = true;
    event.preventDefault();
  } else if (event.code === "ArrowRight") {
    keys.right = true;
    event.preventDefault();
  } else if (event.code === "Space") {
    event.preventDefault();
    if (!event.repeat) launchBall();
  } else if (event.code === "Enter") {
    if (state === "over" || state === "won") newGame();
  }
});

document.addEventListener("keyup", (event) => {
  if (event.code === "ArrowLeft") keys.left = false;
  if (event.code === "ArrowRight") keys.right = false;
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.03);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

newGame();
requestAnimationFrame(frame);
