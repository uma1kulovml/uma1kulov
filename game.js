const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const levelEl = document.getElementById("level");

let score = 0;
let lives = 3;
let level = 1;

let running = false;

// Платформа
let paddle = {
  x: canvas.width / 2,
  y: canvas.height - 30,
  width: 150,
  height: 15,
  speed: 20
};

// Мячики
let balls = [];

function createBall() {
  balls.push({
    x: Math.random() * (canvas.width - 30) + 15,
    y: -20,
    radius: 12,
    color: `hsl(${Math.random() * 360}, 80%, 60%)`,
    speed: 3 + level
  });
}

function drawPaddle() {
  ctx.fillStyle = "#00eaff";
  ctx.shadowBlur = 15;
  ctx.shadowColor = "#00eaff";
  ctx.fillRect(paddle.x - paddle.width / 2, paddle.y, paddle.width, paddle.height);
  ctx.shadowBlur = 0;
}

function drawBall(ball) {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = ball.color;
  ctx.fill();
}

function update() {
  if (!running) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawPaddle();

  balls.forEach((ball, i) => {
    ball.y += ball.speed;

    // Поймал?
    if (
      ball.y + ball.radius >= paddle.y &&
      ball.x > paddle.x - paddle.width / 2 &&
      ball.x < paddle.x + paddle.width / 2
    ) {
      balls.splice(i, 1);
      score++;
      scoreEl.textContent = score;

      if (score % 5 === 0) {
        level++;
        levelEl.textContent = level;
      }
    }

    // Пропустил?
    if (ball.y > canvas.height + 20) {
      balls.splice(i, 1);
      lives--;
      livesEl.textContent = lives;
      if (lives <= 0) {
        running = false;
      }
    }

    drawBall(ball);
  });

  requestAnimationFrame(update);
}

setInterval(() => {
  if (running) createBall();
}, 800);

document.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  paddle.x = e.clientX - rect.left;
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") paddle.x -= paddle.speed;
  if (e.key === "ArrowRight") paddle.x += paddle.speed;
});

document.getElementById("startBtn").onclick = () => {
  if (!running) {
    running = true;
    update();
  }
};

document.getElementById("restartBtn").onclick = () => {
  score = 0;
  lives = 3;
  level = 1;

  scoreEl.textContent = score;
  livesEl.textContent = lives;
  levelEl.textContent = level;

  balls = [];
  running = true;
  update();
};
