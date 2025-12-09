// game.js — simple catcher game using Canvas
// Controls: Move mouse over canvas or use left/right arrow keys or A/D to move paddle.
// Objective: catch falling balls. Lose a life when a ball hits the ground. Score +1 per catch.

(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const livesEl = document.getElementById('lives');
  const levelEl = document.getElementById('level');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');

  // physical sizes (logical)
  let W = canvas.width;
  let H = canvas.height;

  // game state
  let state = {
    running: false,
    score: 0,
    lives: 3,
    level: 1,
    paddleX: W/2,
    paddleW: 160,
    paddleH: 16,
    balls: [],
    spawnTimer: 0,
    spawnInterval: 1000, // ms
    lastTime: 0,
    speedMultiplier: 1
  };

  function resizeCanvas(){
    // keep logical size but scale visually if CSS shrinks it
    const rect = canvas.getBoundingClientRect();
    // no change to internal resolution to keep consistent gameplay
  }
  window.addEventListener('resize', resizeCanvas);

  // helper: random
  const rand = (a,b) => Math.random()*(b-a)+a;

  // input handlers
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    state.paddleX = x;
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A'){
      state.paddleX -= 48;
    } else if(e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D'){
      state.paddleX += 48;
    }
  });

  // start / restart
  startBtn.addEventListener('click', () => {
    if(!state.running) startGame();
  });
  restartBtn.addEventListener('click', () => {
    resetGame();
    startGame();
  });

  function startGame(){
    state.running = true;
    state.lastTime = performance.now();
    state.spawnTimer = 0;
    animate(state.lastTime);
  }

  function resetGame(){
    state.running = false;
    state.score = 0;
    state.lives = 3;
    state.level = 1;
    state.balls = [];
    state.spawnInterval = 1000;
    updateHUD();
  }

  // spawn new ball
  function spawnBall(){
    const radius = rand(10,18);
    const x = rand(radius+20, W - radius - 20);
    const vy = rand(140, 220) * (0.9 + 0.15*state.level) * state.speedMultiplier; // px per second
    const color = `hsl(${rand(160,360)}, 90%, 60%)`;
    state.balls.push({x,y:-radius,vy,r:radius,color, caught:false});
  }

  function updateHUD(){
    scoreEl.textContent = state.score;
    livesEl.textContent = state.lives;
    levelEl.textContent = state.level;
  }

  // main loop
  function animate(now){
    if(!state.running) return;
    const dt = Math.min(40, now - state.lastTime); // cap to avoid huge steps
    state.lastTime = now;

    // spawn logic
    state.spawnTimer += dt;
    if(state.spawnTimer >= state.spawnInterval){
      spawnBall();
      state.spawnTimer = 0;
      // slightly faster spawn on higher score
      if(state.score > 0 && state.score % 8 === 0){
        state.level = Math.min(10, state.level + 1);
        state.spawnInterval = Math.max(400, state.spawnInterval - 80);
        state.speedMultiplier += 0.05;
      }
    }

    // update balls
    for(let i = state.balls.length-1; i >= 0; i--){
      const b = state.balls[i];
      b.y += b.vy * (dt/1000);
      // simple gravity effect in vy slightly (not necessary but adds variety)
      b.vy += 60*(dt/1000);

      // check collision with paddle
      const paddleTop = H - 28 - state.paddleH/2;
      const paddleLeft = state.paddleX - state.paddleW/2;
      const paddleRight = paddleLeft + state.paddleW;

      if(!b.caught && b.y + b.r >= paddleTop && b.y - b.r <= paddleTop + state.paddleH){
        if(b.x >= paddleLeft && b.x <= paddleRight){
          // caught
          b.caught = true;
          state.score += 1;
          updateHUD();
          // pop animation (remove)
          state.balls.splice(i,1);
          continue;
        }
      }

      // missed: hit ground
      if(b.y - b.r > H){
        state.balls.splice(i,1);
        state.lives -= 1;
        updateHUD();
        if(state.lives <= 0){
          endGame();
          return;
        }
      }
    }

    // keep paddle within bounds
    state.paddleX = Math.max(state.paddleW/2 + 10, Math.min(W - state.paddleW/2 - 10, state.paddleX));

    // render
    render();

    requestAnimationFrame(animate);
  }

  function endGame(){
    state.running = false;
    // simple end overlay
    ctx.fillStyle = 'rgba(4,6,12,0.6)';
    ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 32px Inter, Arial';
    ctx.fillText('Game Over', W/2, H/2 - 8);
    ctx.font = '16px Inter, Arial';
    ctx.fillText(`Score: ${state.score}`, W/2, H/2 + 22);
  }

  function render(){
    // clear
    ctx.clearRect(0,0,W,H);

    // background subtle gradient
    const g = ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0, '#091724');
    g.addColorStop(1, '#07121a');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,W,H);

    // draw balls
    for(const b of state.balls){
      // shadow
      ctx.beginPath();
      ctx.ellipse(b.x+6, b.y+8, b.r*0.9, b.r*0.45, 0,0,Math.PI*2);
      ctx.fillStyle = 'rgba(3,6,10,0.55)';
      ctx.fill();

      // ball
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
      ctx.fillStyle = b.color;
      ctx.fill();

      // shine
      ctx.beginPath();
      ctx.arc(b.x - b.r*0.35, b.y - b.r*0.45, b.r*0.35, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();
    }

    // draw paddle
    const px = state.paddleX - state.paddleW/2;
    const py = H - 28 - state.paddleH/2;
    // rounded rect
    roundRect(ctx, px, py, state.paddleW, state.paddleH, 10, true, false);
    // gradient overlay
    const pg = ctx.createLinearGradient(px, py, px + state.paddleW, py);
    pg.addColorStop(0, '#92FE9D');
    pg.addColorStop(1, '#00C9FF');
    ctx.fillStyle = pg;
    roundRect(ctx, px, py, state.paddleW, state.paddleH, 10, true, false);

    // ground line
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.fillRect(0,H-18,W,18);
  }

  function roundRect(ctx,x,y,w,h,r, fill, stroke){
    if (typeof stroke === 'undefined') {
      stroke = true;
    }
    if (typeof r === 'undefined') {
      r = 5;
    }
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w, y,   x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x,   y+h, r);
    ctx.arcTo(x,   y+h, x,   y,   r);
    ctx.arcTo(x,   y,   x+w, y,   r);
    ctx.closePath();
    if(fill) ctx.fill();
    if(stroke) ctx.stroke();
  }

  // initialize HUD values and canvas sizes
  function init(){
    W = canvas.width = 900;
    H = canvas.height = 480;
    state.paddleX = W/2;
    state.paddleW = Math.max(90, Math.min(220, Math.floor(W*0.18)));
    updateHUD();
    // spawn a small initial set
    for(let i=0;i<2;i++) spawnBall();
    render();
  }

  init();

  // auto-start slight demo (not running game)
  // but keep disabled to wait user action
  // startGame();

  // expose to window for debugging/quick start in console
  window.ilyazGame = { state, startGame, resetGame };

})();
