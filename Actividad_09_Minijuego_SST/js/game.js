let retos = [], idx = 0, vidas = 3, puntaje = 0, tiempo = 90, timer = null, fallos = [];

async function init() {
  try { const res = await fetch('data/retos_sst.json'); retos = await res.json(); }
  catch { retos = []; }
}
function startGame() {
  idx = 0; vidas = 3; puntaje = 0; tiempo = 90; fallos = [];
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('gameScreen').classList.remove('hidden');
  renderReto();
  startClock();
}
function startClock() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (tiempo > 0) { tiempo--; updateHud(); }
    else { endGame(); }
  }, 1000);
}
function updateHud() {
  document.getElementById('hudVidas').textContent = '❤️ '.repeat(vidas) || '0';
  document.getElementById('hudPuntos').textContent = `${puntaje} pts`;
  document.getElementById('hudTiempo').textContent = `${tiempo}s`;
  document.getElementById('hudProg').textContent = `${Math.min(idx+1, retos.length)}/${retos.length}`;
}
function renderReto() {
  if (idx >= retos.length || vidas <= 0) return endGame();
  updateHud();
  const r = retos[idx];
  document.getElementById('escenario').textContent = `${r.escenario} · ${r.clasificacion_gtc45}`;
  document.getElementById('situacion').textContent = r.situacion;
  const cont = document.getElementById('opciones');
  cont.innerHTML = '';
  r.opciones.forEach(op => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = op.texto;
    b.onclick = () => selectOption(op, r);
    cont.appendChild(b);
  });
}
function selectOption(op, r) {
  clearInterval(timer);
  if (op.correcta) { puntaje += 100; }
  else { vidas = Math.max(0, vidas - 1); fallos.push(r.clasificacion_gtc45); }
  updateHud();
  document.getElementById('fbTitle').textContent = op.correcta ? '✅ Decisión Segura (+100 pts)' : '⚠️ Riesgo Crítico (-1 vida)';
  document.getElementById('fbText').textContent = op.feedback;
  document.getElementById('modal').classList.add('open');
}
function nextReto() {
  document.getElementById('modal').classList.remove('open');
  idx++;
  if (idx >= retos.length || vidas <= 0) endGame();
  else { renderReto(); startClock(); }
}
function endGame() {
  clearInterval(timer);
  document.getElementById('gameScreen').classList.add('hidden');
  document.getElementById('endScreen').classList.remove('hidden');
  const pct = retos.length ? Math.round((puntaje / (retos.length * 100)) * 100) : 0;
  const nivel = pct >= 80 ? 'Líder SST' : pct >= 50 ? 'Vigía Preventivo' : 'Observador Inicial';
  document.getElementById('finalStats').textContent = `Puntaje: ${puntaje} (${pct}%) — Nivel: ${nivel}`;
  document.getElementById('finalFallos').textContent = fallos.length ? `Peligros a reforzar: ${fallos.join(', ')}` : '¡Sin fallos! Excelente cultura preventiva.';
}
init();
