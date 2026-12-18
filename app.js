const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);

/* ---------- ABAS (com link direto: #cotas, #jogos, #quiz) ---------- */
const abas = [...document.querySelectorAll("nav button")];
function mostrar(id, empurrar=true){
  if(!document.getElementById(id)) id = "inicio";
  document.querySelectorAll("section").forEach(s => s.classList.toggle("active", s.id === id));
  abas.forEach(b => { const on = b.dataset.aba === id; b.classList.toggle("active", on); b.setAttribute("aria-selected", on); });
  if(empurrar) history.replaceState(null, "", "#" + id);
  if(id === "inicio") contar();
  scrollTo({top:0, behavior: reduz ? "auto" : "smooth"});
}
abas.forEach(b => b.onclick = () => mostrar(b.dataset.aba));
addEventListener("hashchange", () => mostrar(location.hash.slice(1), false));

/* ---------- CONTAGEM REGRESSIVA ---------- */
// Ajuste aqui a data/hora do sorteio (mês começa em 0: 11 = dezembro)
const SORTEIO = new Date(new Date().getFullYear(), 11, 31, 22, 0, 0);
const ant = {};
function tic(){
  let d = SORTEIO - new Date();
  if(d <= 0){ $("#contagem").style.display = "none"; $("#legenda-contagem").textContent = "🍀 Sorteio realizado! Confira os jogos na aba “Jogos feitos”."; return; }
  const v = {d:Math.floor(d/864e5), h:Math.floor(d/36e5)%24, m:Math.floor(d/6e4)%60, s:Math.floor(d/1e3)%60};
  for(const k in v){
    const el = $("#t-"+k), txt = String(v[k]).padStart(2,"0");
    if(ant[k] !== txt){ el.textContent = txt; ant[k] = txt; el.classList.remove("tic"); void el.offsetWidth; el.classList.add("tic"); }
  }
  $("#legenda-contagem").textContent = "Contagem para o sorteio de 31/12, às 22h (horário de Brasília)";
}
tic(); setInterval(tic, 1000);

/* ---------- NÚMEROS ANIMADOS ---------- */
function contar(){
  document.querySelectorAll("[data-to]").forEach(el => {
    const fim = +el.dataset.to, pre = el.dataset.pre || "";
    if(reduz){ el.textContent = pre + fim.toLocaleString("pt-BR"); return; }
    const ini = performance.now();
    (function passo(t){
      const p = Math.min((t-ini)/1200, 1), e = 1 - Math.pow(1-p, 3);
      el.textContent = pre + Math.round(fim*e).toLocaleString("pt-BR");
      if(p < 1) requestAnimationFrame(passo);
    })(ini);
  });
}

/* ---------- COPIAR PIX ---------- */
$("#copiar").onclick = async e => {
  const b = e.currentTarget, txt = $("#chave-pix").textContent;
  try{ await navigator.clipboard.writeText(txt); b.textContent = "✔ Copiado!"; }
  catch{ const r = document.createRange(); r.selectNode($("#chave-pix")); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Selecionado: copie com Ctrl+C"; }
  b.classList.add("verde"); setTimeout(() => { b.textContent = "Copiar chave Pix"; b.classList.remove("verde"); }, 2200);
};

/* ---------- JOGOS ---------- */
const apostasSimples = [[14,19,26,37,38,60],[14,27,30,33,43,48],[2,21,23,27,33,42],[6,8,9,45,56,60],[2,3,11,25,34,43],[8,9,10,16,47,50],[1,5,6,26,31,49],[3,9,14,22,47,55],[23,31,32,45,47,54],[6,25,26,38,40,45],[12,17,25,28,38,39],[2,3,17,31,44,50],[16,37,48,57,58,60],[3,5,26,32,33,58],[8,25,27,34,50,60],[1,6,17,33,48,58],[2,6,17,33,36,49],[18,27,35,37,39,59],[3,12,21,30,44,47],[8,10,12,25,43,49],[16,42,53,56,58,59],[1,10,31,38,56,59],[1,2,8,23,24,36],[8,25,30,34,37,57],[12,13,20,24,40,44],[6,9,11,17,23,34],[18,29,33,40,46,56],[8,21,26,29,31,39],[11,28,36,39,45,60],[2,39,41,47,52,59],[1,7,18,22,24,38],[11,25,31,36,51,58],[13,34,38,39,45,49],[8,12,26,28,43,60],[2,9,25,33,40,59],[5,13,17,36,41,57],[8,23,32,37,45,48],[9,26,37,44,48,49],[3,5,9,20,28,57]];
const apostasMultiplas = [[5,15,20,33,36,51,56],[3,5,6,10,20,34,36,41,44,45,58],[8,18,28,41,42,48,53],[18,28,36,42,43,48,52],[5,19,30,33,44,49,55],[9,21,25,34,38,40,57],[2,7,12,21,35,40,57],[14,17,21,35,37,50,55],[4,23,38,47,49,56,59]];
const diaDeSorte = [{n:[1,4,5,10,15,25,30],m:"DEZEMBRO"},{n:[6,8,10,15,23,25,26],m:"DEZEMBRO"},{n:[5,14,15,17,21,23,27],m:"SETEMBRO"},{n:[3,4,5,8,13,25,30],m:"AGOSTO"}];

let linhas = []; // {el, nums, selo}
function bola(n, i, extra=""){
  const s = document.createElement("span");
  s.className = "bola " + extra; s.textContent = String(n).padStart(2,"0");
  s.style.setProperty("--i", Math.min(i, 40)); s.dataset.n = n; return s;
}
function renderJogos(lista, id){
  const c = document.getElementById(id);
  lista.forEach((jogo, k) => {
    const div = document.createElement("div"); div.className = "jogo";
    jogo.forEach((n, i) => div.appendChild(bola(n, k + i)));
    const selo = document.createElement("span"); selo.className = "selo"; selo.hidden = true; div.appendChild(selo);
    c.appendChild(div); linhas.push({el:div, nums:jogo, selo});
  });
}
renderJogos(apostasSimples, "apostas-simples");
renderJogos(apostasMultiplas, "apostas-multiplas");
diaDeSorte.forEach((j, k) => {
  const d = document.createElement("div");
  const l = document.createElement("div"); l.className = "jogo";
  j.n.forEach((n, i) => l.appendChild(bola(n, k*3 + i, "sorte")));
  const m = document.createElement("div"); m.className = "mes"; m.textContent = j.m;
  d.append(l, m); $("#dia-sorte").appendChild(d);
});

const nomes = {4:"Quadra!", 5:"Quina!", 6:"SENA! 🎉"};
function conferir(){
  const sorteadas = [...new Set((($("#dezenas").value.match(/\d+/g)) || []).map(Number).filter(n => n>=1 && n<=60))];
  const r = $("#resultado-conf");
  let melhor = 0, premiados = 0;
  linhas.forEach(({el, nums, selo}) => {
    const hits = nums.filter(n => sorteadas.includes(n)).length;
    el.querySelectorAll(".bola").forEach(b => b.classList.toggle("hit", sorteadas.includes(+b.dataset.n)));
    selo.hidden = !sorteadas.length;
    selo.textContent = hits + (hits === 1 ? " acerto" : " acertos") + (nomes[hits] ? " · " + nomes[hits] : "");
    selo.classList.toggle("bom", hits >= 4);
    melhor = Math.max(melhor, hits); if(hits >= 4) premiados++;
  });
  if(!sorteadas.length) r.textContent = "";
  else if(sorteadas.length < 6) r.textContent = "Faltam " + (6 - sorteadas.length) + " dezena(s) para completar o resultado.";
  else if(melhor >= 4){ r.textContent = "🎉 " + premiados + " jogo(s) com quadra ou mais! Melhor jogo: " + melhor + " acertos."; confete(); }
  else r.textContent = "Melhor jogo: " + melhor + " acertos. Ainda não foi dessa vez 🍀";
}
$("#dezenas").oninput = conferir;
$("#limpar").onclick = () => { $("#dezenas").value = ""; conferir(); };

/* ---------- QUIZ DE NATAL: 100 perguntas, 10 por rodada ---------- */
// formato: [pergunta, resposta correta, errada, errada, errada]

const quiz = {deck:[], perg:[], i:0, acertos:0, travado:false};
const embaralhar = a => { a = [...a]; for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const guardar = (k, v) => { try{ v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); }catch{} };
const ler = k => { try{ return +localStorage.getItem(k) || 0; }catch{ return 0; } };
const qc = $("#quiz-card");

function inicioQuiz(){
  const rec = ler("quizRecorde");
  qc.innerHTML = `<div class="fim"><h2>🎄 Quiz de Natal</h2>
    <p>10 perguntas sorteadas entre ${BANCO.length}. Quanto você sabe sobre o Natal?</p>
    ${rec ? `<p>🏆 Seu recorde: <strong>${rec}/10</strong></p>` : ""}
    <button class="btn" id="comecar">Começar quiz</button></div>`;
  $("#comecar").onclick = novaRodada;
}
function novaRodada(){
  if(quiz.deck.length < 10) quiz.deck = embaralhar(BANCO.keys()); // não repete perguntas até esgotar as 100
  quiz.perg = quiz.deck.splice(0, 10).map(k => BANCO[k]);
  quiz.i = 0; quiz.acertos = 0; mostrarPergunta();
}
function mostrarPergunta(){
  const [q, certa, ...erradas] = quiz.perg[quiz.i];
  const ops = embaralhar([certa, ...erradas]);
  quiz.travado = false;
  qc.innerHTML = `<div class="quiz-topo"><span>Pergunta ${quiz.i+1} de 10</span><span>✅ ${quiz.acertos} acertos</span></div>
    <div class="barra"><i style="width:${quiz.i*10}%"></i></div>
    <h2 class="pergunta"></h2><div class="opcoes"></div><div class="feedback" aria-live="polite"></div>
    <button class="btn verde" id="proxima" hidden></button>`;
  qc.querySelector(".pergunta").textContent = q;
  const box = qc.querySelector(".opcoes");
  ops.forEach(t => { const b = document.createElement("button"); b.className = "opcao"; b.textContent = t; b.onclick = () => responder(b, t === certa, certa); box.appendChild(b); });
  requestAnimationFrame(() => qc.querySelector(".barra i").style.width = (quiz.i*10) + "%");
}
function responder(btn, ok, certa){
  if(quiz.travado) return; quiz.travado = true;
  qc.querySelectorAll(".opcao").forEach(b => { b.disabled = true; if(b.textContent === certa) b.classList.add("certa"); });
  if(ok) quiz.acertos++; else btn.classList.add("errada");
  qc.querySelector(".feedback").textContent = ok ? ["🎉 Acertou!","🌟 Mandou bem!","🎁 Isso mesmo!"][Math.floor(Math.random()*3)] : "😅 Quase! A resposta certa está em verde.";
  const p = $("#proxima"); p.hidden = false; p.textContent = quiz.i === 9 ? "Ver resultado" : "Próxima pergunta"; p.focus();
  p.onclick = () => { quiz.i++; quiz.i < 10 ? mostrarPergunta() : fimQuiz(); };
}
function fimQuiz(){
  const a = quiz.acertos, rec = ler("quizRecorde"), novo = a > rec;
  if(novo) guardar("quizRecorde", a);
  const msg = a === 10 ? "Perfeito! Você é o próprio Papai Noel! 🎅" : a >= 7 ? "Muito bem! Espírito natalino de sobra! 🎄" : a >= 4 ? "Bom resultado! Dá para melhorar na próxima 🎁" : "Calma, o Natal ainda tem muito a ensinar! 🌟";
  qc.innerHTML = `<div class="fim"><h2>Resultado final</h2><div class="nota">${a}/10</div><p>${msg}</p>
    ${novo && a > 0 ? "<p>🏆 Novo recorde!</p>" : ""}
    <button class="btn" id="de-novo">Jogar de novo</button></div>`;
  $("#de-novo").onclick = novaRodada;
  if(a >= 7) confete();
}
inicioQuiz();

/* ---------- NEVE (canvas) ---------- */
(function(){
  if(reduz) return;
  const c = $("#neve"), x = c.getContext("2d"); let W, H, f = [];
  function ajustar(){ W = c.width = c.offsetWidth; H = c.height = c.offsetHeight; f = Array.from({length: Math.round(W/16)}, () => ({x:Math.random()*W, y:Math.random()*H, r:1+Math.random()*2.6, v:.4+Math.random()*1, o:Math.random()*6})); }
  addEventListener("resize", ajustar); ajustar();
  (function loop(t){
    x.clearRect(0,0,W,H); x.fillStyle = "rgba(255,255,255,.85)";
    f.forEach(p => { p.y += p.v; p.x += Math.sin(t/1200 + p.o)*.4; if(p.y > H){ p.y = -5; p.x = Math.random()*W; }
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.3); x.fill(); });
    requestAnimationFrame(loop);
  })(0);
})();

/* ---------- CONFETE ---------- */
function confete(){
  if(reduz) return;
  const c = $("#confete"), x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const cores = ["#f7931e","#ffd166","#2a9d62","#e63946","#4cc9f0","#fff"];
  const ps = Array.from({length:140}, () => ({x:innerWidth/2, y:innerHeight*.35, vx:(Math.random()-.5)*16, vy:-Math.random()*14-3, s:5+Math.random()*7, c:cores[Math.floor(Math.random()*cores.length)], r:Math.random()*6}));
  let n = 0;
  (function q(){
    x.clearRect(0,0,c.width,c.height);
    ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .2; x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); x.restore(); });
    if(++n < 200) requestAnimationFrame(q); else x.clearRect(0,0,c.width,c.height);
  })();
}

/* ---------- INÍCIO ---------- */
$("#ano").textContent = new Date().getFullYear();
mostrar(location.hash.slice(1) || "inicio", false);
