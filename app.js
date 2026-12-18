{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const L = window.LESSONS;
const KEY = 'ingles-do-dia-v1';

let S = {cur: 0, scores: {}, streak: 0, lastDate: null, review: []};
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

let lesson, shadowScores = {}, answers = {};

/* ---------- voz ---------- */
const synth = window.speechSynthesis;
let voices = [];
const loadVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en(-|_)/i.test(v.lang)) : []; };
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
const pick = i => {
  const us = voices.filter(v => /en(-|_)US/i.test(v.lang));
  const pool = us.length ? us : voices;
  return pool.length ? pool[i % pool.length] : null;
};
function speak(text, i = 0, queue = false) {
  if (!synth) return;
  if (!queue) synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = +$('#rate').value; const v = pick(i); if (v) u.voice = v;
  synth.speak(u);
}

/* ---------- microfone ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(onText, btn) {
  if (!SR) return null;
  const r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1;
  let final = '';
  r.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
      else interim += e.results[i][0].transcript;
    }
    onText(final.trim(), interim, false);
  };
  r.onend = () => { btn.classList.remove('on'); btn.textContent = btn.dataset.label || 'Falar'; onText(final.trim(), '', true); };
  r.onerror = e => { $('#micst').textContent = e.error === 'not-allowed' ? 'Permita o microfone nas configurações do navegador.' : 'Não entendi. Tente de novo.'; };
  btn.classList.add('on'); btn.textContent = 'Ouvindo'; r.start();
  return r;
}

/* ---------- comparação de frases ---------- */
function diff(target, said) {
  const t = norm(target).split(' '), s = norm(said).split(' ');
  const m = t.map(() => s.map(() => 0));
  for (let i = t.length - 1; i >= 0; i--) for (let j = s.length - 1; j >= 0; j--)
    m[i][j] = t[i] === s[j] ? 1 + ((m[i + 1] || [])[j + 1] || 0) : Math.max((m[i + 1] || [])[j] || 0, m[i][j + 1] || 0);
  const hit = new Set(); let i = 0, j = 0;
  while (i < t.length && j < s.length) {
    if (t[i] === s[j]) { hit.add(i); i++; j++; }
    else if (((m[i + 1] || [])[j] || 0) >= (m[i][j + 1] || 0)) i++; else j++;
  }
  return {html: t.map((w, k) => `<span class="${hit.has(k) ? 'w-ok' : 'w-no'}">${esc(w)}</span>`).join(' '), pct: Math.round(100 * hit.size / t.length)};
}

/* ---------- telas ---------- */
const PG = [['s-review','revisao','Revisão'],['s-learn','aprender','Aprender'],['s-listen','ouvir','Ouvir'],['s-speak','falar','Falar'],['s-ex','praticar','Praticar'],['s-end','nota','Nota']];
const seen = new Set();
$('#tabs').innerHTML = PG.map((p, i) => `<button data-go="${p[1]}" id="t-${p[1]}"><i>${i + 1}</i>${p[2]}</button>`).join('');
PG.forEach((p, i) => { if (i < PG.length - 1) { const b = document.createElement('button'); b.className = 'pri next'; b.textContent = 'Próximo: ' + PG[i + 1][2]; b.dataset.go = PG[i + 1][1]; document.getElementById(p[0]).append(b); } });
function go(h) {
  const p = PG.find(x => x[1] === h) || PG[0];
  PG.forEach(x => { document.getElementById(x[0]).classList.toggle('on', x === p); $('#t-' + x[1]).classList.toggle('on', x === p); });
  seen.add(p[1]); seen.forEach(s => $('#t-' + s).classList.add('done'));
  if (location.hash.slice(1) !== p[1]) history.replaceState(null, '', '#' + p[1]);
  window.scrollTo(0, 0); synth && synth.cancel();
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); const h = e.target.closest('[data-hear]'); if (h) speak(h.dataset.hear); });
addEventListener('hashchange', () => go(location.hash.slice(1)));

/* ---------- revisão ---------- */
function addWord(term, meaning) {
  let r = S.review.find(x => x.term === term);
  if (r) r.misses++; else S.review.push({term, meaning, misses: 1, ok: 0});
  save(); drawReview();
}
function drawReview() {
  const list = S.review.filter(r => r.misses > r.ok).sort((a, b) => (b.misses - b.ok) - (a.misses - a.ok)).slice(0, 10);
  $('#review').innerHTML = list.length ? list.map((r, i) => `<div class="card"><b>${esc(r.term)}</b><div class="mut" id="rm${i}" hidden>${esc(r.meaning)}</div><div class="row" style="margin-top:8px"><button data-show="${i}">Ver</button><button data-hear="${esc(r.term)}">Ouvir</button><button data-ok="${i}">Lembrei</button><button data-miss="${i}">Esqueci</button></div></div>`).join('')
    : '<p class="mut">Nada para revisar. Quando você tocar em "Não sabia" numa palavra, ela aparece aqui nas próximas lições.</p>';
  $('#review').onclick = e => {
    const d = e.target.dataset;
    if (d.show) $('#rm' + d.show).hidden = false;
    if (d.ok || d.miss) { const r = list[+(d.ok || d.miss)]; d.ok ? r.ok++ : r.misses++; save(); drawReview(); }
  };
}

/* ---------- aprender ---------- */
function drawLearn() {
  const c = lesson.concept;
  $('#cname').textContent = c ? c.name : 'Vocabulário do dia';
  $('#concept').innerHTML = c ? `<p>${esc(c.explain)}</p>${c.examples.map(x => `<div class="ex"><button class="sm" data-hear="${esc(x[0])}">Ouvir</button><div><div>${esc(x[0])}</div><div class="pt">${esc(x[1])}</div></div></div>`).join('')}<div class="box"><b>Pronúncia:</b> ${esc(c.pron)}</div>` : '<p>Hoje o foco é vocabulário. Ouça cada termo, leia o exemplo em voz alta e marque o que você não sabia.</p>';
  $('#vtitle').textContent = lesson.vocab.length + ' palavras e frases';
  $('#vocab').innerHTML = lesson.vocab.map((v, i) => `<div class="voc"><b>${esc(v[0])}</b> <span class="mut">(${esc(v[1])})</span><div>${esc(v[2])}</div><div class="mut">${esc(v[3])}</div><div class="row" style="margin-top:6px"><button class="sm" data-hear="${esc(v[0] + '. ' + v[3])}">Ouvir</button><button class="sm" data-add="${i}">Não sabia</button></div></div>`).join('');
  $('#vocab').onclick = e => { const i = e.target.dataset.add; if (i !== undefined) { addWord(lesson.vocab[i][0], lesson.vocab[i][2]); e.target.textContent = 'Na revisão'; e.target.disabled = true; } };
}

/* ---------- ouvir ---------- */
function drawListen() {
  $('#script').innerHTML = lesson.dialog.map(l => `<p><b>${esc(l[0])}:</b> ${esc(l[1])}</p>`).join('');
  $('#lq').innerHTML = lesson.questions.map((q, i) => `<div style="margin-top:14px"><label for="lq${i}">${esc(q[0])}</label><input id="lq${i}"><div class="res mut" id="la${i}"></div></div>`).join('') +
    '<button id="lcheck" style="margin-top:12px">Ver respostas</button>';
  $('#lcheck').onclick = () => lesson.questions.forEach((q, i) => { $('#la' + i).textContent = 'Resposta: ' + q[1]; });
}
$('#play').onclick = () => {
  if (!synth) { $('#script').closest('details').open = true; return; }
  synth.cancel(); const sp = [...new Set(lesson.dialog.map(l => l[0]))];
  lesson.dialog.forEach(l => speak(l[1], sp.indexOf(l[0]), true));
};
$('#stop').onclick = () => synth && synth.cancel();
$('#rate').oninput = e => { $('#rv').textContent = e.target.value; };

/* ---------- falar ---------- */
let rec = null, pIdx = 0;
function drawShadow() {
  $('#shadow').innerHTML = lesson.repeat.map((t, i) => `<div class="sh"><div class="tgt">${esc(t)}</div><div class="row"><button class="sm" data-hear="${esc(t)}">Ouvir</button><button class="sm" data-rep="${i}" data-label="Repetir">Repetir</button></div><div class="res" id="sr${i}"></div></div>`).join('');
  $('#shadow').onclick = e => {
    const i = e.target.dataset.rep; if (i === undefined) return;
    if (!SR) { $('#sr' + i).textContent = 'Microfone indisponível neste navegador. Use o Chrome.'; return; }
    rec && rec.stop();
    rec = listen((fin, inter, done) => {
      const said = (fin + ' ' + inter).trim();
      if (!done) { $('#sr' + i).textContent = said; return; }
      if (!fin) { $('#sr' + i).textContent = 'Não ouvi nada. Tente de novo.'; return; }
      const d = diff(lesson.repeat[i], fin); shadowScores[i] = Math.max(shadowScores[i] || 0, d.pct);
      $('#sr' + i).innerHTML = d.html + ` <span class="mut">· ${d.pct}%</span>`;
    }, e.target);
  };
}
function bubble(cls, text) { const d = document.createElement('div'); d.className = 'b ' + cls; d.textContent = text; $('#chat').append(d); }
function ask() {
  const p = lesson.prompts[pIdx];
  if (!p) { bubble('t', 'Great job! That was the last question. Try again tomorrow with new ones.'); return; }
  bubble('t', p[0]); speak(p[0]);
}
function drawSpeak() { $('#chat').innerHTML = ''; pIdx = 0; drawShadow(); ask(); }
$('#again').onclick = () => { const p = lesson.prompts[pIdx]; if (p) speak(p[0]); };
$('#send').onclick = () => {
  const t = $('#say').value.trim(); const p = lesson.prompts[pIdx]; if (!t || !p) return;
  bubble('u', t); $('#say').value = '';
  const m = document.createElement('div'); m.className = 'model';
  m.innerHTML = '<b>Resposta modelo:</b> <span></span><div class="mut">Compare com a sua: o que ela diz que você não disse? Repita a modelo em voz alta.</div>';
  m.querySelector('span').textContent = p[1];
  const b = document.createElement('button'); b.className = 'sm'; b.textContent = 'Ouvir modelo'; b.style.marginTop = '6px'; b.onclick = () => speak(p[1]); m.append(b);
  $('#chat').append(m); pIdx++; setTimeout(ask, 400);
};
$('#mic').dataset.label = 'Falar';
$('#mic').onclick = () => {
  if (!SR) { $('#micst').textContent = 'Microfone do app indisponível aqui. Toque no microfone do teclado para ditar.'; return; }
  if ($('#mic').classList.contains('on')) { rec && rec.stop(); return; }
  const base = $('#say').value;
  rec = listen((fin, inter) => { $('#say').value = (base ? base + ' ' : '') + (fin + ' ' + inter).trim(); $('#micst').textContent = ''; }, $('#mic'));
};

/* ---------- praticar ---------- */
function drawEx() {
  $('#exs').innerHTML = lesson.exercises.map((x, i) => `<div style="margin-bottom:16px"><label for="ex${i}">${esc(x[0])}</label><input id="ex${i}" autocomplete="off" autocapitalize="off"><div class="res" id="er${i}"></div></div>`).join('');
}
$('#check').onclick = () => {
  answers = {};
  lesson.exercises.forEach((x, i) => {
    const v = $('#ex' + i).value, out = $('#er' + i);
    if (!x[1].length) { out.innerHTML = `<span class="mut">Livre. Exemplo de resposta:</span> ${esc(x[2])}`; return; }
    const ok = x[1].some(a => norm(a) === norm(v)); answers[i] = ok;
    out.innerHTML = ok ? '<span class="w-ok">Certo!</span>' : `<span class="w-no">${v.trim() ? 'Quase.' : 'Em branco.'}</span> Versão certa: ${esc(x[2])}`;
  });
};

/* ---------- nota ---------- */
$('#finish').onclick = () => {
  $('#check').onclick();
  const auto = Object.values(answers), ex = auto.length ? auto.filter(Boolean).length / auto.length : 0;
  const sv = lesson.repeat.map((_, i) => shadowScores[i] || 0), sh = sv.reduce((a, b) => a + b, 0) / sv.length / 100;
  const score = Math.round((ex * 6 + sh * 4) * 10) / 10;
  const today = dayKey(new Date()), y = new Date(); y.setDate(y.getDate() - 1);
  const y2 = new Date(); y2.setDate(y2.getDate() - 2);
  if (S.lastDate !== today) S.streak = (S.lastDate === dayKey(y) || (new Date().getDay() === 1 && S.lastDate === dayKey(y2))) ? S.streak + 1 : 1;
  S.lastDate = today; S.last = score;
  S.scores[S.cur] = Math.max(S.scores[S.cur] || 0, score);
  let msg;
  if (score >= 8) { msg = 'Muito bem! A próxima lição está liberada.'; if (S.cur < L.length - 1 && S.cur === Math.max(...Object.keys(S.scores).map(Number))) S.cur++; }
  else if (score >= 6) msg = 'Bom trabalho. Repita os exercícios e as frases que ficaram em vermelho para passar de 8.';
  else msg = 'Vale refazer esta lição amanhã com calma, ouvindo cada frase antes de repetir.';
  save(); header(); drawAll();
  $('#eval').innerHTML = `<div class="score">${score}/10</div><p>Exercícios: ${Math.round(ex * 100)}% · Repetição: ${Math.round(sh * 100)}%</p><p></p>`;
  $('#eval p:last-child').textContent = msg;
};
function drawAll() {
  const unlocked = Math.max(S.cur, ...Object.keys(S.scores).map(Number), 0);
  $('#all').innerHTML = L.map((l, i) => `<button data-pick="${i}" ${i > unlocked ? 'disabled' : ''}><b>${i + 1}. ${esc(l.title)}</b> <span class="mut">· ${esc(l.focus)}${S.scores[i] != null ? ' · nota ' + S.scores[i] : ''}</span></button>`).join('');
  $('#all').onclick = e => { const b = e.target.closest('[data-pick]'); if (b && !b.disabled) { open(+b.dataset.pick); go('revisao'); } };
}

/* ---------- montar ---------- */
function header() {
  $('#date').textContent = new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
  $('#title').textContent = lesson.title; $('#focus').textContent = lesson.focus;
  $('#nles').textContent = (L.indexOf(lesson) + 1) + '/' + L.length;
  $('#streak').textContent = S.streak || 0; $('#last').textContent = S.last ?? '–';
}
function open(i) {
  lesson = L[i]; shadowScores = {}; answers = {}; $('#eval').innerHTML = '';
  header(); drawReview(); drawLearn(); drawListen(); drawSpeak(); drawEx(); drawAll();
}
open(Math.min(S.cur, L.length - 1));
go(location.hash.slice(1));

/* ---------- instalar e offline ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferred = e;
  const b = document.createElement('button'); b.className = 'pri'; b.textContent = 'Instalar app';
  b.onclick = async () => { deferred.prompt(); await deferred.userChoice; b.remove(); };
  $('#msg').append(b);
});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
