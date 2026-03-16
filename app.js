const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const waveEl = document.getElementById("wave");
const messageEl = document.getElementById("message");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");

const keys = {};
let gameRunning = false;
let score = 0;
let lives = 3;
let wave = 1;
let lastTime = 0;
let shootCooldown = 0;
let enemyDirection = 1;

const player = {
  x: 425,
  y: 540,
  w: 50,
  h: 20,
  speed: 350
};

let bullets = [];
let enemyBullets = [];
let enemies = [];

function createEnemies() {
  enemies = [];
  const rows = Math.min(3 + wave - 1, 5);
  const cols = 8;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      enemies.push({
        x: 80 + c * 90,
        y: 60 + r * 55,
        w: 40,
        h: 25
      });
    }
  }
}

function resetGame() {
  score = 0;
  lives = 3;
  wave = 1;
  bullets = [];
  enemyBullets = [];
  enemyDirection = 1;
  player.x = 425;
  createEnemies();
  updateHud();
  messageEl.textContent = "Press Start to play";
  gameRunning = false;
  draw();
}

function startGame() {
  if (!gameRunning) {
    gameRunning = true;
    messageEl.textContent = "";
    lastTime = 0;
    requestAnimationFrame(loop);
  }
}

function updateHud() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  waveEl.textContent = wave;
}

function shootBullet() {
  bullets.push({
    x: player.x + player.w / 2 - 2,
    y: player.y,
    w: 4,
    h: 12,
    speed: 500
  });
}

function enemyShoot() {
  if (enemies.length === 0) return;
  const shooter = enemies[Math.floor(Math.random() * enemies.length)];
  enemyBullets.push({
    x: shooter.x + shooter.w / 2 - 2,
    y: shooter.y + shooter.h,
    w: 4,
    h: 12,
    speed: 250
  });
}

function rectHit(a, b) {
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y;
}

function update(dt) {
  if ((keys["a"] || keys["ArrowLeft"]) && player.x > 0) {
    player.x -= player.speed * dt;
  }
  if ((keys["d"] || keys["ArrowRight"]) && player.x + player.w < canvas.width) {
    player.x += player.speed * dt;
  }

  shootCooldown -= dt;
  if (keys[" "] && shootCooldown <= 0) {
    shootBullet();
    shootCooldown = 0.35;
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].y -= bullets[i].speed * dt;
    if (bullets[i].y + bullets[i].h < 0) bullets.splice(i, 1);
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    enemyBullets[i].y += enemyBullets[i].speed * dt;
    if (enemyBullets[i].y > canvas.height) enemyBullets.splice(i, 1);
  }

  let hitEdge = false;
  for (const enemy of enemies) {
    enemy.x += 50 * enemyDirection * dt;
    if (enemy.x <= 0 || enemy.x + enemy.w >= canvas.width) hitEdge = true;
  }

  if (hitEdge) {
    enemyDirection *= -1;
    for (const enemy of enemies) enemy.y += 20;
  }

  if (Math.random() < 0.01 + wave * 0.002) {
    enemyShoot();
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (rectHit(bullets[i], enemies[j])) {
        bullets.splice(i, 1);
        enemies.splice(j, 1);
        score += 100;
        break;
      }
    }
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    if (rectHit(enemyBullets[i], player)) {
      enemyBullets.splice(i, 1);
      lives--;
      updateHud();
      if (lives <= 0) {
        gameRunning = false;
        messageEl.textContent = "Game Over";
      }
    }
  }

  for (const enemy of enemies) {
    if (enemy.y + enemy.h >= player.y) {
      gameRunning = false;
      messageEl.textContent = "Game Over";
    }
  }

  if (enemies.length === 0 && gameRunning) {
    wave++;
    bullets = [];
    enemyBullets = [];
    enemyDirection = 1;
    createEnemies();
    messageEl.textContent = `Wave ${wave}`;
  }

  updateHud();
}

function drawPlayer() {
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.moveTo(player.x + player.w / 2, player.y);
  ctx.lineTo(player.x, player.y + player.h);
  ctx.lineTo(player.x + player.w, player.y + player.h);
  ctx.closePath();
  ctx.fill();
}

function drawEnemies() {
  ctx.fillStyle = "#f43f5e";
  for (const e of enemies) {
    ctx.fillRect(e.x, e.y, e.w, e.h);
    ctx.fillRect(e.x + 8, e.y - 8, 24, 8);
  }
}

function drawBullets() {
  ctx.fillStyle = "#facc15";
  for (const b of bullets) ctx.fillRect(b.x, b.y, b.w, b.h);

  ctx.fillStyle = "#22c55e";
  for (const b of enemyBullets) ctx.fillRect(b.x, b.y, b.w, b.h);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  for (let i = 0; i < 80; i++) {
    ctx.fillRect((i * 97) % canvas.width, (i * 53) % canvas.height, 2, 2);
  }

  drawPlayer();
  drawEnemies();
  drawBullets();
}

function loop(timestamp) {
  if (!gameRunning) {
    draw();
    return;
  }

  if (!lastTime) lastTime = timestamp;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.033);
  lastTime = timestamp;

  update(dt);
  draw();

  if (gameRunning) requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.key === " ") e.preventDefault();
});

window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);

createEnemies();
updateHud();
draw();