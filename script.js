const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const restartBtn = document.getElementById("restart");

const player = {
  w: 52,
  h: 20,
  x: canvas.width / 2 - 26,
  y: canvas.height - 34,
  speed: 7,
};

const state = {
  score: 0,
  lives: 3,
  over: false,
  meteors: [],
  spawnTimer: 0,
  keys: new Set(),
};

function spawnMeteor() {
  const radius = 10 + Math.random() * 16;
  state.meteors.push({
    x: radius + Math.random() * (canvas.width - radius * 2),
    y: -radius,
    r: radius,
    vy: 2 + Math.random() * 3 + state.score * 0.02,
  });
}

function resetGame() {
  state.score = 0;
  state.lives = 3;
  state.over = false;
  state.meteors.length = 0;
  state.spawnTimer = 0;
  player.x = canvas.width / 2 - player.w / 2;
  scoreEl.textContent = String(state.score);
  livesEl.textContent = String(state.lives);
  restartBtn.hidden = true;
  requestAnimationFrame(loop);
}

function update() {
  if (state.over) return;

  if (state.keys.has("ArrowLeft") || state.keys.has("a")) {
    player.x -= player.speed;
  }
  if (state.keys.has("ArrowRight") || state.keys.has("d")) {
    player.x += player.speed;
  }
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

  state.spawnTimer -= 1;
  if (state.spawnTimer <= 0) {
    spawnMeteor();
    state.spawnTimer = Math.max(18, 50 - Math.floor(state.score / 4));
  }

  for (let i = state.meteors.length - 1; i >= 0; i -= 1) {
    const m = state.meteors[i];
    m.y += m.vy;

    const hitX = m.x + m.r > player.x && m.x - m.r < player.x + player.w;
    const hitY = m.y + m.r > player.y && m.y - m.r < player.y + player.h;

    if (hitX && hitY) {
      state.meteors.splice(i, 1);
      state.lives -= 1;
      livesEl.textContent = String(state.lives);
      if (state.lives <= 0) {
        state.over = true;
        restartBtn.hidden = false;
      }
      continue;
    }

    if (m.y - m.r > canvas.height) {
      state.meteors.splice(i, 1);
      state.score += 1;
      scoreEl.textContent = String(state.score);
    }
  }
}

function drawStarField() {
  for (let i = 0; i < 65; i += 1) {
    const x = (i * 97) % canvas.width;
    const y = (i * 53 + state.score * 2) % canvas.height;
    ctx.fillStyle = "rgba(210,225,255,0.35)";
    ctx.fillRect(x, y, 2, 2);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawStarField();

  ctx.fillStyle = "#7fa4ff";
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = "#d6e2ff";
  ctx.fillRect(player.x + 10, player.y - 8, player.w - 20, 8);

  state.meteors.forEach((m) => {
    const gradient = ctx.createRadialGradient(m.x - 4, m.y - 4, 2, m.x, m.y, m.r);
    gradient.addColorStop(0, "#ffcb6b");
    gradient.addColorStop(1, "#f76e11");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  });

  if (state.over) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OYUN BİTTİ", canvas.width / 2, canvas.height / 2 - 16);
    ctx.font = "24px Inter, sans-serif";
    ctx.fillText(`Skor: ${state.score}`, canvas.width / 2, canvas.height / 2 + 24);
  }
}

function loop() {
  update();
  draw();
  if (!state.over) requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "a", "d"].includes(key)) {
    state.keys.add(key === "arrowleft" ? "ArrowLeft" : key === "arrowright" ? "ArrowRight" : key);
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowleft") state.keys.delete("ArrowLeft");
  if (key === "arrowright") state.keys.delete("ArrowRight");
  if (key === "a" || key === "d") state.keys.delete(key);
});

restartBtn.addEventListener("click", resetGame);

requestAnimationFrame(loop);
