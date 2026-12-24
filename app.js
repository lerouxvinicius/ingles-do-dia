{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const icon = (id, cls = 'ico') => `<svg class="${cls}"><use href="#i-${id}"/></svg>`;
const days = n => n + (n === 1 ? ' dia' : ' dias');
const L = window.LESSONS;
const VERSION = 13; // mude junto com o cache em sw.js
const PASS = 6; // nota que conclui a lição e abre a próxima
const KEY = 'ingles-do-dia-v1';
const FOCUS_ICON = {'Gramática': 'book', 'Vocabulário': 'pen', 'Situação nos EUA': 'plane', 'Entrevista': 'brief', 'Conversa livre': 'ball', 'Revisão': 'loop'};

let S = {cur: 0, scores: {}, streak: 0, lastDate: null, review: [], spoken: 0};
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
S.spoken = S.spoken || 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

let lesson, li = 0, shadowScores = {}, answers = {}, rate = 0.9, si = 0;

/* ---------- voz ---------- */
const synth = window.speechSynthesis;
let voices = [];
const loadVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en(-|_)/i.test(v.lang)) : []; };
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
const pick = i => { const us = voices.filter(v => /en(-|_)US/i.test(v.lang)); const p = us.length ? us : voices; return p.length ? p[i % p.length] : null; };
function speak(text, i = 0, queue = false, hooks = {}) {
  if (!synth) return;
  if (!queue) synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = hooks.rate || rate; const v = pick(i); if (v) u.voice = v;
  if (hooks.start) u.onstart = hooks.start; if (hooks.end) u.onend = hooks.end;
  synth.speak(u);
}

/* ---------- microfone ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const MIC_ERR = {
  'network': 'Sem internet. O reconhecimento de voz precisa de conexão.',
  'not-allowed': 'Sem permissão. Permita o microfone nas configurações do navegador.',
  'service-not-allowed': 'O reconhecimento de voz está bloqueado neste aparelho. Permita o microfone e o ditado nas configurações.',
  'language-not-supported': 'O reconhecimento de voz em inglês não está disponível neste aparelho. Instale o idioma inglês (EUA) ou use o Chrome.',
  'audio-capture': 'Microfone não encontrado. Confira se ele está conectado e se outro app não está usando.',
  'no-speech': 'Não ouvi nada. Toque e fale de novo.',
  'mic-gone': 'O microfone escolhido não está conectado. Conecte o fone ou toque em Testar meus microfones.',
  'mic-silent': 'Este microfone ligou, mas não mandou som. Toque em Testar meus microfones e escolha outro.',
  'model': 'Não consegui carregar o reconhecimento de voz. Confira a internet e tente de novo.',
  'no-words': 'Ouvi sua voz, mas não entendi as palavras. Toque e fale de novo, um pouco mais perto do celular.',
  'aborted': 'A gravação foi interrompida. Toque e fale de novo.'
};
// onText(final, parcial, terminou, erro): o erro só chega quando nada foi reconhecido.
// Com um microfone escolhido em S.mic, quem ouve é o app; sem escolha, é o reconhecimento do celular.
const canSpeak = () => !!(SR || S.mic);
let busy = false;
function listen(onText, onState, onInfo, target) {
  if (S.mic) {
    busy = true; onState(true);
    return AppMic.listen(S.mic, target, {info: onInfo, off: () => onState(false), end: (text, err, scores, clip) => { busy = false; onState(false); onText(text, '', true, err ? MIC_ERR[err] : '', scores, clip); }});
  }
  const r = new SR(); r.lang = 'en-US'; r.interimResults = true;
  let final = '', err = '', over = false;
  const finish = () => { if (over) return; over = true; onState(false); onText(final.trim(), '', true, final.trim() ? '' : err); };
  r.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript + ' '; else interim += e.results[i][0].transcript;
    }
    onText(final.trim(), interim, false);
  };
  r.onend = finish;
  r.onerror = e => { err = MIC_ERR[e.error] || `Erro no microfone (${e.error}). Tente de novo.`; finish(); };
  onState(true);
  try { r.start(); } catch (e) { err = 'Não consegui ligar o microfone. Tente de novo.'; finish(); }
  return r;
}

/* ---------- comparação ---------- */
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const words = s => norm(s).split(' ').map(x => /^\d+$/.test(x) && NUM[x] || x);
const FIT = -4.5; // limite medido com vozes de sotaque brasileiro: acima disso, o som combina com a palavra
function diff(target, said, scores) {
  const t = words(target);
  // "7" vale por "seven", e "over time" vale por "overtime" quando é assim que a frase escreve.
  const s = words(said).flatMap((x, k, all) => t.includes(x + all[k + 1]) ? [x + all[k + 1]] : k && t.includes(all[k - 1] + x) ? [] : [x]);
  const m = Array.from({length: t.length + 1}, () => new Array(s.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--) for (let j = s.length - 1; j >= 0; j--)
    m[i][j] = t[i] === s[j] ? 1 + m[i + 1][j + 1] : Math.max(m[i + 1][j], m[i][j + 1]);
  const hit = new Set(); let i = 0, j = 0;
  while (i < t.length && j < s.length) { if (t[i] === s[j]) { hit.add(i); i++; j++; } else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++; }
  // Vale a palavra entendida no texto livre ou a que combina com o som. Se a frase como um todo não combina, só vale o texto.
  if (scores) { const all = new Set(hit); t.forEach((_, k) => { if (scores[k] > FIT) all.add(k); }); if (all.size >= .6 * t.length) all.forEach(k => hit.add(k)); }
  return {html: t.map((w, k) => `<span class="${hit.has(k) ? 'w-ok' : 'w-no'}">${esc(w)}</span>`).join(' '), missed: [...new Set(t.filter((_, k) => !hit.has(k)))], pct: Math.round(100 * hit.size / t.length)};
}
// Guia das palavras que não saíram: como dizer, com sons do português, uma dica e o áudio devagar.
function howTo(list) {
  if (!list.length) return '';
  return `<div class="how"><b>Como dizer</b><div class="mut">Leia como em português. MAIÚSCULAS são a sílaba forte.</div>${list.map(w => {
    const p = PRON[w], tip = pronTip(w), show = /^(i|i'm|i'd|us|api|sql|s3|dbt)$/.test(w) ? w.toUpperCase().replace("'M", "'m").replace("'D", "'d") : w;
    return `<div class="w"><button class="say" data-word="${esc(show)}" aria-label="Ouvir ${esc(show)} devagar">${icon('vol')}</button><div><b>${esc(show)}</b>${p ? ` <span class="pr">${esc(p)}</span>` : ''}${tip ? `<div class="mut">${esc(tip)}</div>` : ''}</div></div>`;
  }).join('')}</div>`;
}

/* ---------- navegação ---------- */
const PG = [['s-path','trilha','Trilha','path'],['s-learn','aprender','Aprender','book'],['s-listen','ouvir','Ouvir','head'],['s-speak','falar','Falar','mic'],['s-ex','praticar','Praticar','pen'],['s-prog','progresso','Progresso','chart']];
$('#tabsin').innerHTML = PG.map(p => `<button data-go="${p[1]}" id="t-${p[1]}">${icon(p[3])}${p[2]}</button>`).join('');
[1, 2, 3].forEach(i => { const b = document.createElement('button'); b.className = 'cta'; b.textContent = 'Continuar para ' + PG[i + 1][2]; b.dataset.go = PG[i + 1][1]; document.getElementById(PG[i][0]).append(b); });
function go(h) {
  const p = PG.find(x => x[1] === h) || PG[0];
  PG.forEach(x => { document.getElementById(x[0]).classList.toggle('on', x === p); const t = $('#t-' + x[1]); t.classList.toggle('on', x === p); t.setAttribute('aria-current', x === p ? 'page' : 'false'); });
  if (location.hash.slice(1) !== p[1]) history.replaceState(null, '', '#' + p[1]);
  window.scrollTo(0, 0); stopAll();
  if (p[1] === 'progresso') drawProgress();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go);
  const h = e.target.closest('[data-hear]'); if (h) speak(h.dataset.hear);
  const w = e.target.closest('[data-word]'); if (w) speak(w.dataset.word, 0, false, {rate: .7});
});
addEventListener('hashchange', () => go(location.hash.slice(1)));

/* ---------- trilha ---------- */
function unlocked() { return Math.max(S.cur, ...Object.keys(S.scores).map(Number), 0); }
function unlockNext() { const u = unlocked(); if (S.scores[u] >= PASS && u < L.length - 1) { S.cur = u + 1; save(); } }
function drawPath() {
  $('#date').textContent = new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
  const u = unlocked();
  $('#path').innerHTML = '<span class="fill" id="pfill"></span>' + L.map((l, i) => {
    const st = i === li ? 'cur' : S.scores[i] >= PASS ? 'done' : i > u ? 'lock' : '';
    const dot = st === 'done' ? icon('check') : st === 'lock' ? icon('lock') : st === 'cur' ? icon('play') : `<span style="font-size:13px;font-weight:600">${i + 1}</span>`;
    const sub = S.scores[i] != null ? `${l.focus}, nota ${S.scores[i]}` : l.focus;
    return `<button class="node ${st}" data-pick="${i}" ${st === 'lock' ? 'disabled' : ''}><span class="dot">${dot}</span><span class="tile">${icon(FOCUS_ICON[l.focus] || 'book')}</span><span><b>${esc(l.title)}</b><small>${esc(sub)}</small></span><span class="go">${st === 'lock' ? '' : icon('chev')}</span></button>`;
  }).join('');
  const nodes = [...document.querySelectorAll('.node')], last = nodes[Math.min(u, nodes.length - 1)];
  requestAnimationFrame(() => { const f = $('#pfill'); if (f && last) f.style.height = Math.max(0, last.offsetTop + last.offsetHeight / 2 - 24) + 'px'; });
  $('#streak1').textContent = days(S.streak || 0);
}
$('#path').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b && !b.disabled) { openLesson(+b.dataset.pick); go('aprender'); } });

/* ---------- aprender ---------- */
function addWord(term, meaning) {
  let r = S.review.find(x => x.term === term);
  if (r) r.misses++; else S.review.push({term, meaning, misses: 1, ok: 0});
  save(); drawReview();
}
function drawReview() {
  const list = S.review.filter(r => r.misses > r.ok).sort((a, b) => (b.misses - b.ok) - (a.misses - a.ok)).slice(0, 10);
  $('#revp').hidden = !list.length;
  $('#review').innerHTML = list.map((r, i) => `<div class="rcard"><b>${esc(r.term)}</b><div class="mut" id="rm${i}" hidden>${esc(r.meaning)}</div><div class="row"><button class="sm" data-show="${i}">Ver</button><button class="say sm" data-hear="${esc(r.term)}" aria-label="Ouvir">${icon('vol')}</button></div><div class="row"><button class="sm ok" data-ok="${i}">Lembrei</button><button class="sm no" data-miss="${i}">Esqueci</button></div></div>`).join('');
  $('#review').onclick = e => {
    const d = e.target.closest('button')?.dataset || {};
    if (d.show) $('#rm' + d.show).hidden = false;
    if (d.ok || d.miss) { const r = list[+(d.ok || d.miss)]; d.ok ? r.ok++ : r.misses++; save(); drawReview(); }
  };
}
function drawLearn() {
  const c = lesson.concept;
  $('#ltitle').textContent = lesson.title; $('#lfocus').textContent = lesson.focus;
  $('#cname').textContent = c ? c.name : 'Vocabulário do dia';
  $('#concept').innerHTML = c
    ? `<p>${esc(c.explain)}</p>${c.examples.map(x => `<div class="ex"><button class="say" data-hear="${esc(x[0])}" aria-label="Ouvir">${icon('vol')}</button><div><div>${esc(x[0])}</div><div class="pt">${esc(x[1])}</div></div></div>`).join('')}<div class="tip">${icon('mic')}<span>${esc(c.pron)}</span></div>`
    : '<p>Hoje o foco é vocabulário. Ouça cada termo, leia o exemplo em voz alta e marque o que você não sabia.</p>';
  $('#vtitle').textContent = lesson.vocab.length + ' palavras e frases';
  $('#vocab').innerHTML = lesson.vocab.map((v, i) => `<div class="voc"><button class="say" data-hear="${esc(v[0] + '. ' + v[3])}" aria-label="Ouvir">${icon('vol')}</button><div style="flex:1"><b>${esc(v[0])}</b> <span class="pr">${esc(v[1])}</span><div>${esc(v[2])}</div><div class="mut">${esc(v[3])}</div><button class="sm ghost" data-add="${i}" style="margin-top:8px">Não sabia</button></div></div>`).join('');
  $('#vocab').onclick = e => { const b = e.target.closest('[data-add]'); if (b) { const v = lesson.vocab[+b.dataset.add]; addWord(v[0], v[2]); b.textContent = 'Na revisão'; b.disabled = true; } };
}

/* ---------- ouvir ---------- */
const bars = n => Array.from({length: n}, (_, i) => `<i style="height:${20 + Math.round(Math.abs(Math.sin(i * 1.7)) * 70)}%;animation-delay:${(i % 9) * 0.07}s"></i>`).join('');
$('#wave').innerHTML = bars(40);
$('#bigwave').innerHTML = bars(26);
$('#speed').innerHTML = [0.7, 0.9, 1].map(r => `<button data-rate="${r}" class="${r === rate ? 'on' : ''}">${r === 1 ? 'Normal' : r === 0.9 ? 'Médio' : 'Lento'}</button>`).join('');
$('#speed').onclick = e => { const b = e.target.closest('[data-rate]'); if (!b) return; rate = +b.dataset.rate; [...$('#speed').children].forEach(x => x.classList.toggle('on', x === b)); };
let playing = false;
function setPlaying(on) { playing = on; $('#player').classList.toggle('live', on); $('#play').innerHTML = icon(on ? 'stop' : 'play'); }
$('#play').onclick = () => {
  if (!synth) { $('#script').closest('details').open = true; return; }
  if (playing) { synth.cancel(); setPlaying(false); return; }
  synth.cancel(); const sp = [...new Set(lesson.dialog.map(l => l[0]))];
  setPlaying(true);
  lesson.dialog.forEach((l, k) => speak(l[1], sp.indexOf(l[0]), true, k === lesson.dialog.length - 1 ? {end: () => setPlaying(false)} : {}));
};
function drawListen() {
  $('#script').innerHTML = lesson.dialog.map(l => `<p><b>${esc(l[0])}:</b> ${esc(l[1])}</p>`).join('');
  $('#lq').innerHTML = lesson.questions.map((q, i) => `<div class="q"><label for="lq${i}">${esc(q[0])}</label><input id="lq${i}" autocomplete="off"><div class="ans" id="la${i}"></div></div>`).join('');
}
$('#lcheck').onclick = () => lesson.questions.forEach((q, i) => { $('#la' + i).textContent = 'Resposta: ' + q[1]; });

/* ---------- falar ---------- */
let rec = null;
function stopAll() { synth && synth.cancel(); setPlaying(false); rec && rec.stop(); }
function drawLine() {
  const t = lesson.repeat[si];
  $('#tgt').innerHTML = t.split(' ').map(w => `<span role="button" tabindex="0">${esc(w)}</span>`).join(' '); $('#tipbox').innerHTML = ''; $('#scount').textContent = (si + 1) + '/' + lesson.repeat.length;
  $('#prev').disabled = si === 0; $('#nextl').textContent = si === lesson.repeat.length - 1 ? 'Ir para Responda' : 'Próxima frase';
  $('#sres').innerHTML = ''; if (!busy) $('#micst').textContent = canSpeak() ? 'Toque e fale' : AppMic.supported ? 'Toque em Testar meus microfones, logo abaixo.' : 'Microfone indisponível neste navegador. Use o Chrome.';
}
$('#tgt').onclick = e => {
  const w = e.target.closest('span'); if (!w || busy) return;
  const was = w.classList.contains('on'); $('#tgt').querySelectorAll('.on').forEach(x => x.classList.remove('on'));
  $('#tipbox').innerHTML = was ? '' : howTo(words(w.textContent)); if (was) return;
  w.classList.add('on'); speak(w.textContent.replace(/[.,?!]+$/, ''), 0, false, {rate: .7});
};
$('#tgt').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } };
$('#hearline').onclick = () => speak(lesson.repeat[si]);
$('#prev').onclick = () => { if (si > 0) { si--; drawLine(); } };
$('#nextl').onclick = () => { if (si < lesson.repeat.length - 1) { si++; drawLine(); } else $('#chat').scrollIntoView({behavior: 'smooth', block: 'center'}); };
$('#mic').onclick = () => {
  if (!canSpeak()) return;
  if ($('#sayc').classList.contains('listening')) { rec && rec.stop(); return; }
  if (busy || testing) return;
  synth && synth.cancel();
  const target = lesson.repeat[si], idx = si, scores = shadowScores;
  rec = listen((fin, inter, done, err, fit, clip) => {
    if (err) { $('#micst').textContent = err; if (AppMic.supported) $('#sres').innerHTML = '<button class="sm" data-mictest style="margin-top:10px">Testar meus microfones</button>'; return; }
    if (!done) { $('#micst').textContent = (fin + ' ' + inter).trim() || 'Ouvindo…'; return; }
    if (!fin && !fit) { $('#micst').textContent = 'Não ouvi nada. Toque e fale de novo.'; return; }
    const d = diff(target, fin, fit); scores[idx] = Math.max(scores[idx] || 0, d.pct); S.spoken++; save();
    $('#micst').textContent = 'Toque e fale';
    if (scores !== shadowScores || idx !== si) return; // já mudou de frase ou de lição
    const k = d.pct >= 85 ? ['good', 'Ótima pronúncia!'] : d.pct >= 60 ? ['mid', 'Dá para entender! Treine as palavras em vermelho.'] : ['bad', 'Vamos treinar as palavras em vermelho.'];
    $('#sres').innerHTML = `<div class="result ${k[0]}">${icon(k[0] === 'good' ? 'check' : 'loop')}<div><b>${k[1]}</b> <span class="mut">${d.pct}%</span><div style="margin-top:4px">${d.html}</div>${clip ? `${d.pct < 85 && fin ? `<div class="mut" style="margin-top:6px">O app entendeu: ${esc(fin)}</div>` : ''}<button class="sm" id="mine" style="margin-top:10px">Ouvir minha voz</button>` : ''}</div></div>${howTo(d.missed)}`;
    if (clip) $('#mine').onclick = () => { synth && synth.cancel(); AppMic.play(clip); };
  }, on => { $('#sayc').classList.toggle('listening', on); if (on) $('#micst').textContent = 'Ouvindo…'; }, info => { $('#micst').textContent = info; }, target);
};

let pIdx = 0;
function bubble(cls, text) { const d = document.createElement('div'); d.className = 'b ' + cls; d.textContent = text; $('#chat').append(d); }
function ask() { const p = lesson.prompts[pIdx]; if (!p) { bubble('t', 'Great job! That was the last question for today.'); return; } bubble('t', p[0]); }
function drawSpeak() { si = 0; drawLine(); $('#chat').innerHTML = ''; pIdx = 0; spoken = null; ask(); }
// Botões de ouvir e gravar uma frase dentro da conversa. A gravação é avaliada como nas frases de cima.
function practice(box, text) {
  const row = document.createElement('div'); row.className = 'row';
  row.innerHTML = `<button class="sm" data-a="hear">Ouvir</button>${canSpeak() ? '<button class="sm" data-a="rec">Gravar esta frase</button>' : ''}`;
  const out = document.createElement('div'); box.append(row, out);
  row.onclick = e => {
    const k = e.target.dataset.a, b = e.target; if (k === 'hear') { speak(text); return; }
    if (k !== 'rec') return;
    if (b.classList.contains('on')) { rec && rec.stop(); return; }
    if (busy || testing) return;
    synth && synth.cancel(); out.innerHTML = '<p class="mut"></p>'; const st = out.firstChild;
    rec = listen((fin, inter, done, err, fit, clip) => {
      if (err || (done && !fin && !fit)) { st.textContent = err || MIC_ERR['no-speech']; return; }
      if (!done) return;
      const d = diff(text, fin, fit); S.spoken++; save();
      out.innerHTML = `<div class="result ${d.pct >= 85 ? 'good' : d.pct >= 60 ? 'mid' : 'bad'}"><div><b>${d.pct >= 85 ? 'Muito bem!' : d.pct >= 60 ? 'Dá para entender!' : 'Vamos treinar.'}</b> <span class="mut">${d.pct}%</span><div>${d.html}</div></div></div>${howTo(d.missed.slice(0, 5))}`;
    }, on => { b.classList.toggle('on', on); b.textContent = on ? 'Parar' : 'Gravar esta frase'; if (on) st.textContent = 'Ouvindo…'; }, info => { st.textContent = info; }, text);
  };
}
let spoken = null; // última resposta ditada: {clip, raw}
async function correct(t, voice) {
  const box = document.createElement('div'); box.className = 'fix'; box.innerHTML = '<span class="mut">Corrigindo… Na primeira vez demora mais, porque baixa o corretor (20 MB).</span>'; $('#chat').append(box);
  let r, scores = null;
  try { r = await Correct.run(t, !voice); } catch (e) { box.innerHTML = '<span class="mut">Não consegui corrigir agora. Compare com a resposta modelo.</span>'; return; }
  if (voice) scores = await AppMic.score(voice.clip, t).catch(() => null);
  box.innerHTML = fixHtml(r)
    + (r.short ? '<div class="mut" style="margin-top:6px">Tente responder com uma frase completa, como na resposta modelo.</div>' : '')
    + (r.full ? '' : '<div class="mut" style="margin-top:6px">O corretor completo não carregou. Conferi só os erros mais comuns.</div>');
  if (scores) {
    const d = diff(t, voice.raw, scores), p = document.createElement('div'); p.style.marginTop = '12px';
    p.innerHTML = d.missed.length ? `<b>Sua pronúncia</b><div>${d.html}</div>${howTo(d.missed.slice(0, 5))}` : '<span class="ok2">Pronúncia clara em todas as palavras.</span>';
    box.append(p);
  }
  if (r.found.length) { const p = document.createElement('div'); p.innerHTML = '<div class="mut" style="margin-top:12px">Agora diga a versão corrigida:</div>'; box.append(p); practice(p, r.text); }
}
$('#send').onclick = async () => {
  const t = $('#say').value.trim(), p = lesson.prompts[pIdx], chat = lesson; if (!t || !p || busy || $('#send').disabled) return;
  const voice = spoken; spoken = null; $('#send').disabled = true;
  bubble('u', t); $('#say').value = ''; $('#rst').textContent = ''; grow();
  try { await correct(t, voice); } finally { $('#send').disabled = false; }
  if (lesson !== chat) return;
  const m = document.createElement('div'); m.className = 'model';
  m.innerHTML = '<b>Resposta modelo</b><div class="tx"></div><div class="mut" style="margin-top:4px">O que ela diz que a sua não disse?</div>';
  m.querySelector('.tx').textContent = p[1]; practice(m, p[1]);
  $('#chat').append(m); pIdx++; setTimeout(() => { if (lesson === chat) ask(); }, 350);
};
$('#chat').addEventListener('click', e => { const b = e.target.closest('.b.t'); if (b) speak(b.textContent); });
const grow = () => { const t = $('#say'); t.style.height = 'auto'; t.style.height = Math.min(180, t.scrollHeight + 3) + 'px'; };
$('#say').addEventListener('input', grow);
$('#rmic').onclick = () => {
  if (!canSpeak()) { $('#rst').textContent = 'Toque no microfone do teclado para ditar.'; return; }
  if ($('#rmic').classList.contains('on')) { rec && rec.stop(); return; }
  if (busy || testing) return;
  synth && synth.cancel();
  const base = $('#say').value;
  rec = listen((fin, inter, done, err, fit, clip) => {
    $('#rst').textContent = err || (!done ? 'Ouvindo…' : clip ? 'O texto é o que você disse? Se o app entendeu outra coisa, arrume. Se o erro foi seu, deixe: ele corrige ao enviar. ' : '');
    if (done && clip) { const b = document.createElement('button'); b.className = 'sm'; b.textContent = 'Ouvir minha voz'; b.style.cssText = 'display:block;margin-top:8px'; b.onclick = () => { synth && synth.cancel(); AppMic.play(clip); }; $('#rst').append(b); }
    if (done) spoken = clip && fin && !base.trim() ? {clip, raw: fin} : null;
    if (!err) { $('#say').value = (base ? base + ' ' : '') + (fin + ' ' + inter).trim(); grow(); }
  }, on => { $('#rmic').classList.toggle('on', on); $('#rst').textContent = on ? 'Ouvindo…' : ''; }, info => { $('#rst').textContent = info; });
};

/* ---------- escolher o microfone ---------- */
let testing = false, mics = [];
function drawMic() {
  $('#micp').hidden = !AppMic.supported;
  $('#mnow').textContent = S.mic ? 'Em uso: ' + S.mic.name + '. O app ouve direto por ele.' : 'Em uso: o microfone que o celular escolhe. Se ele não ouvir você, teste os outros.';
  const rows = mics.length ? mics : S.mic ? [S.mic] : [];
  $('#mlist').innerHTML = rows.map((d, i) => `<div class="mrow"><button class="mopt ${S.mic && S.mic.id === d.id ? 'on' : ''}" data-mic="${i}"><span class="txt">${esc(d.name)}<small>${d.res || ''}</small></span><span class="bar"><i id="mb${i}"></i></span></button>${d.clip ? `<button class="say" data-clip="${i}" aria-label="Ouvir como você soa em ${esc(d.name)}">${icon('vol')}</button>` : ''}</div>`).join('')
    + (S.mic && SR ? '<button class="mopt" data-mic="sys"><span class="txt">Voltar ao reconhecimento do celular</span></button>' : '');
}
function useMic(d) {
  S.mic = d ? {id: d.id, label: d.label, name: d.name, raw: !!d.raw} : null; save(); drawMic(); drawLine();
  if (!d) { $('#mst').textContent = ''; return; }
  const ok = 'Pronto! Suba a tela e toque no microfone amarelo. Os botões de som mostram como sua voz chegou em cada microfone.';
  $('#mst').textContent = 'Preparando o reconhecimento de voz…';
  AppMic.prepare(p => { $('#mst').textContent = 'Baixando o reconhecimento de voz (40 MB, só na primeira vez): ' + p + '%'; })
    .then(() => { if (S.mic) $('#mst').textContent = ok; }, () => { $('#mst').textContent = MIC_ERR.model; });
}
async function testMics() {
  if (testing || busy) return;
  testing = true; $('#mtest').disabled = true; stopAll();
  const say = t => { $('#mst').textContent = t; };
  try {
    say('Se o celular pedir, permita o microfone.');
    mics = await AppMic.devices(true); drawMic();
    say('Preparando o reconhecimento de voz…');
    await AppMic.prepare(p => say('Baixando o reconhecimento de voz (40 MB, só na primeira vez): ' + p + '%'));
    // Cada microfone é testado com som puro e com os filtros do celular; fica o jeito em que a voz chega melhor.
    for (const [i, d] of mics.entries()) {
      for (const raw of [true, false]) {
        d.res = 'Testando…'; drawMic();
        const r = await AppMic.test(d, raw, t => say(`Teste ${i * 2 + (raw ? 1 : 2)} de ${mics.length * 2}. ${t}`), v => { const b = $('#mb' + i); if (b) b.style.width = Math.min(100, v * 500) + '%'; });
        if (r.err === 'not-allowed') throw new DOMException('', 'NotAllowedError');
        if (r.fit != null && (d.fit == null || r.fit > d.fit)) Object.assign(d, {fit: r.fit, clip: r.clip, raw});
      }
      d.res = d.fit == null ? 'Não ouviu você' : d.fit > -1.5 ? 'Som bom' : d.fit > -4 ? 'Som razoável' : 'Som ruim'; drawMic();
    }
    const best = mics.filter(d => d.fit != null).sort((a, b) => b.fit - a.fit)[0];
    if (best) useMic(best); else say('Nenhum microfone ouviu você. Confira a permissão e o fone, e teste de novo falando mais alto.');
  } catch (e) { say(e instanceof DOMException ? MIC_ERR[AppMic.code(e)] : MIC_ERR.model); }
  testing = false; $('#mtest').disabled = false;
}
$('#mtest').onclick = testMics;
$('#mlist').onclick = e => { const c = e.target.closest('[data-clip]'); if (c) { if (!testing && !busy) AppMic.play(mics[+c.dataset.clip].clip); return; } const b = e.target.closest('[data-mic]'); if (!b || testing || busy) return; useMic(b.dataset.mic === 'sys' ? null : (mics.length ? mics : [S.mic])[+b.dataset.mic]); };
$('#sres').addEventListener('click', e => { if (e.target.closest('[data-mictest]')) { $('#micp').scrollIntoView({block: 'center'}); testMics(); } });

/* ---------- praticar ---------- */
function drawEx() {
  $('#ecount').textContent = lesson.exercises.length + ' exercícios';
  $('#exs').innerHTML = lesson.exercises.map((x, i) => `<div class="exq"><label for="ex${i}">${esc(x[0])}</label><textarea id="ex${i}" rows="1" autocomplete="off" autocapitalize="off"${isShort(x) ? ' placeholder="Só a palavra ou a frase toda"' : ''}></textarea><div class="res" id="er${i}"></div></div>`).join('');
  $('#eval').innerHTML = '';
  document.querySelectorAll('#exs textarea').forEach(t => {
    t.oninput = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 3 + 'px'; };
    t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); t.blur(); } };
  });
}
// Exercícios em que basta escrever a parte que falta ou que muda.
const isShort = x => x[0].includes('___') || /^Corrija:/i.test(x[0]);
// Em "Corrija", aceita qualquer trecho seguido da resposta que contenha tudo o que mudou: "works", "she works"...
function fixes(wrong, right) {
  const w = norm(wrong).split(' '), r = norm(right).split(' ');
  let a = 0, z = 0;
  while (a < w.length && a < r.length && w[a] === r[a]) a++;
  while (z < w.length - a && z < r.length - a && w[w.length - 1 - z] === r[r.length - 1 - z]) z++;
  const end = r.length - z, out = [r.join(' ')];
  if (end > a) for (let i = 0; i <= a; i++) for (let j = end; j <= r.length; j++) out.push(r.slice(i, j).join(' '));
  return out;
}
// Respostas aceitas. Com lacuna "___", vale a palavra sozinha, a frase com a lacuna preenchida ou a versão certa.
function accepted(x) {
  if (!isShort(x)) return x[1].map(norm);
  const phrase = x[0].replace(/^[^:_]+:\s*/, '').replace(/\([^)]*\)/g, ' ');
  if (!x[0].includes('___')) return [...x[1], x[2]].flatMap(a => fixes(phrase, a));
  const fill = a => norm(phrase.replace('___', () => a)).replace(/ '/g, "'"); // "I 'm" vira "I'm"
  return [...x[1].map(norm), ...x[1].map(fill), norm(x[2])];
}
// Compara palavra por palavra: em vermelho o que sobrou na resposta, em verde o que faltou.
function compare(mine, right) {
  const A = mine.trim().split(/\s+/), B = right.trim().split(/\s+/), a = A.map(norm), b = B.map(norm);
  const m = Array.from({length: a.length + 1}, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = a[i] === b[j] ? 1 + m[i + 1][j + 1] : Math.max(m[i + 1][j], m[i][j + 1]);
  const ka = new Set(), kb = new Set(); let i = 0, j = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { ka.add(i++); kb.add(j++); } else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++; }
  return {close: 2 * ka.size / (a.length + b.length), extra: a.filter((_, k) => !ka.has(k)),
    mine: A.map((w, k) => ka.has(k) ? esc(w) : `<span class="w-no">${esc(w)}</span>`).join(' '), right: B.map((w, k) => kb.has(k) ? esc(w) : `<span class="w-ok"><b>${esc(w)}</b></span>`).join(' ')};
}
// Uma ou duas letras de diferença: é erro de digitação, não de inglês.
function typo(x, y) {
  const d = Array.from({length: x.length + 1}, (_, i) => [i]); for (let j = 0; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return y.length > 3 && d[x.length][y.length] <= (y.length > 6 ? 2 : 1);
}
const hearBtn = t => `<button class="sm hearv" data-hear="${esc(t)}" style="margin-top:10px">Ouvir a versão certa</button>`;
function fixHtml(r) {
  return r.found.length
    ? `<b>Sua frase corrigida</b><div style="margin-top:6px">${esc(r.text)}</div>${r.found.map(f => `<div class="chg"><s>${esc(f.from)}</s> → <b>${esc(f.to)}</b><div class="mut">${esc(f.why)}</div></div>`).join('')}`
    : '<span class="ok2">Não encontrei erros de gramática.</span>';
}
// Frase livre: corrige o que a pessoa escreveu e mostra outro exemplo.
async function freeAnswer(x, v, out) {
  const other = `<div style="margin-top:12px"><span class="mut">Outro exemplo:</span> ${esc(x[2])}</div>`;
  if (!v.trim()) { out.innerHTML = '<span class="mut">Em branco. Escreva sua frase para o app corrigir.</span>' + other; return; }
  const turn = out.dataset.turn = String(Math.random());
  out.innerHTML = '<span class="mut">Corrigindo sua frase…</span>';
  const r = await Correct.run(v, true).catch(() => null);
  if (out.dataset.turn !== turn) return; // já corrigiu de novo
  if (!r) { out.innerHTML = '<span class="mut">Não consegui corrigir agora.</span>' + other; return; }
  const need = [...x[0].matchAll(/"([^"]+)"/g)].map(m => m[1]).filter(w => !norm(v).includes(norm(w)));
  out.innerHTML = `<div class="fix">${fixHtml(r)}${need.length ? `<div class="mut" style="margin-top:8px">Faltou usar "${esc(need.join('", "'))}" na frase.</div>` : ''}${r.short ? '<div class="mut" style="margin-top:8px">Tente uma frase completa, com sujeito e verbo.</div>' : ''}${r.full ? '' : '<div class="mut" style="margin-top:8px">O corretor completo não carregou. Conferi só os erros mais comuns.</div>'}</div>${other}`;
  practice(out.firstChild, r.text);
}
$('#check').onclick = () => {
  answers = {};
  lesson.exercises.forEach((x, i) => {
    const v = $('#ex' + i).value, out = $('#er' + i), key = norm(v);
    if (!x[1].length) { freeAnswer(x, v, out); return; }
    const also = Object.entries(ALSO[x[2]] || {}).find(a => norm(a[0]) === key), ok = accepted(x).includes(key) || !!also; answers[i] = ok;
    if (ok) { out.innerHTML = `<span class="w-ok">Certo!</span>${also ? `<div class="why">${esc(also[1])}</div>` : ''}`; return; }
    const why = WHY[x[2]] ? `<div class="why">${esc(WHY[x[2]])}</div>` : '';
    if (!key) { out.innerHTML = `<span class="w-no">Em branco.</span> Versão certa: ${esc(x[2])}${why}${hearBtn(x[2])}`; return; }
    // Compara com a resposta aceita mais parecida, para não marcar como erro o que também estaria certo.
    const tidy = r => (r.includes(' ') ? r[0].toUpperCase() + r.slice(1) + (/[.?!]$/.test(r) ? '' : x[2].slice(-1).replace(/[a-z]/i, '')) : r).replace(/\bi\b/g, 'I');
    const best = [x[2], ...x[1].map(tidy)].map(r => ({r, c: compare(v, r)})).sort((p, q) => q.c.close - p.c.close)[0], c = best.c;
    const spell = accepted(x).some(a => typo(key, a)), long = key.includes(' ') && c.close > 0;
    const right = norm(best.r) === norm(x[2]) || !long ? x[2] : best.r;
    const mix = [...new Set(c.extra.length ? c.extra : key.split(' '))].filter(w => MIXUP[w] && !norm(x[2]).split(' ').includes(w)).map(w => `<div class="why">${esc(MIXUP[w])}</div>`).join('');
    out.innerHTML = `<span class="w-no">${spell || c.close >= .5 ? 'Quase.' : 'Ainda não.'}</span>${spell ? ' Confira a escrita.' : ''}`
      + (long ? `<div style="margin-top:6px"><span class="mut">Você:</span> ${c.mine}</div>` : '')
      + `<div style="margin-top:6px"><span class="mut">Versão certa:</span> ${long && right === best.r ? c.right : esc(right)}</div>${mix}${why}${hearBtn(right)}`;
  });
};
$('#finish').onclick = () => {
  $('#check').onclick();
  const auto = Object.values(answers), ex = auto.length ? auto.filter(Boolean).length / auto.length : 0;
  const sv = lesson.repeat.map((_, i) => shadowScores[i] || 0), sh = sv.reduce((a, b) => a + b, 0) / sv.length / 100;
  const score = Math.round((canSpeak() ? ex * 6 + sh * 4 : ex * 10) * 10) / 10; // sem reconhecimento de voz, só os exercícios contam
  const now = new Date(), y = new Date(), y2 = new Date(); y.setDate(y.getDate() - 1); y2.setDate(y2.getDate() - 2);
  const today = dayKey(now);
  if (S.lastDate !== today) S.streak = (S.lastDate === dayKey(y) || (now.getDay() === 1 && S.lastDate === dayKey(y2))) ? (S.streak || 0) + 1 : 1;
  S.lastDate = today; S.last = score; S.scores[li] = Math.max(S.scores[li] || 0, score);
  let msg;
  const next = li < L.length - 1 ? 'A próxima lição está liberada na trilha.' : 'Esta é a última lição da trilha.';
  if (score >= 8) msg = 'Muito bem! ' + next;
  else if (score >= PASS) msg = 'Bom trabalho! ' + next + ' Para subir a nota, repita as frases e os exercícios.';
  else msg = 'Vale refazer esta lição com calma, ouvindo cada frase antes de repetir.';
  unlockNext(); save(); drawPath();
  const parts = `Exercícios ${Math.round(ex * 100)}%` + (canSpeak() ? `, repetição ${Math.round(sh * 100)}%` : '');
  const note = !canSpeak() ? '<p class="mut">Este navegador não reconhece voz, então a nota veio só dos exercícios.</p>'
    : !Object.keys(shadowScores).length ? '<div class="result mid"><div>Você não gravou nenhuma frase. A repetição na aba Falar vale 40% da nota.<br><button class="sm" data-go="falar" style="margin-top:8px">Gravar frases agora</button></div></div>' : '';
  $('#eval').innerHTML = `<div class="panel" style="text-align:center"><div class="score">${score}</div><div class="mut">de 10</div><p>${parts}</p><p class="msg"></p>${note}<button class="cta" data-go="trilha">Voltar para a trilha</button></div>`;
  $('#eval .msg').textContent = msg;
};

/* ---------- progresso ---------- */
function drawProgress() {
  const done = Object.values(S.scores).filter(s => s >= PASS).length, pct = Math.round(100 * done / L.length);
  const vals = Object.values(S.scores), avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '–';
  const r = 56, c = 2 * Math.PI * r;
  $('#ring').innerHTML = `<svg width="132" height="132"><circle cx="66" cy="66" r="${r}" fill="none" stroke="#2e2252" stroke-width="12"/><circle cx="66" cy="66" r="${r}" fill="none" stroke="#5ee6b0" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg><div><span><b>${pct}%</b><span class="mut">da fase 1</span></span></div>`;
  $('#tdone').textContent = done; $('#tavg').textContent = avg; $('#tsh').textContent = S.spoken;
  $('#streak2').textContent = days(S.streak || 0);
  const high = vals.filter(s => s >= 9).length;
  const goals = [['Concluir 6 lições', done, 6, 'trilha', 'Continuar a trilha'], ['Falar 50 frases em voz alta', S.spoken, 50, 'falar', 'Gravar frases agora'], ['Tirar 9 ou mais em 3 lições', high, 3, 'praticar', 'Refazer os exercícios'], ['Estudar 7 dias seguidos', S.streak || 0, 7, 'aprender', 'Fazer a lição de hoje']];
  $('#ms').innerHTML = goals.map(g => { const ok = g[1] >= g[2]; return `<button class="ms ${ok ? 'done' : ''}" data-goal="${g[3]}"><span class="ck">${ok ? icon('check') : ''}</span><span class="txt"><span class="row"><span>${g[0]}</span><span class="mut">${Math.min(g[1], g[2])}/${g[2]}</span></span><span class="bar"><i style="width:${Math.min(100, 100 * g[1] / g[2])}%"></i></span>${ok ? '' : `<span class="todo">${g[4]}</span>`}</span><span class="go">${icon('chev')}</span></button>`; }).join('');
}
$('#ms').addEventListener('click', e => {
  const b = e.target.closest('[data-goal]'); if (!b) return;
  const to = b.dataset.goal, busy = Object.keys(shadowScores).length && !$('#eval').innerHTML; // lição começada e não concluída
  if (to === 'trilha' && !busy) { // primeira lição que ainda falta concluir
    const i = L.findIndex((_, k) => k <= unlocked() && !(S.scores[k] >= PASS));
    if (i >= 0 && i !== li) openLesson(i);
  }
  if (to === 'falar') { // primeira frase ainda não gravada
    const i = lesson.repeat.findIndex((_, k) => shadowScores[k] == null);
    if (i >= 0) { si = i; drawLine(); }
  }
  if (to === 'aprender' && !busy && li !== unlocked()) openLesson(unlocked());
  if (to === 'praticar' && !busy) {
    // Refaz uma lição que ainda pode chegar a 9: a aberta ou, se não servir, a de maior nota abaixo de 9.
    const best = Object.keys(S.scores).map(Number).filter(i => L[i] && S.scores[i] < 9).sort((a, z) => S.scores[z] - S.scores[a])[0];
    const i = S.scores[li] < 9 ? li : best ?? unlocked();
    if (i !== li) openLesson(i); else if ($('#eval').innerHTML) drawEx();
  }
  go(to);
  if (to === 'trilha') $('.node.cur').scrollIntoView({block: 'center'});
});

/* ---------- montar ---------- */
function openLesson(i) {
  li = i; lesson = L[i]; shadowScores = {}; answers = {};
  drawPath(); drawReview(); drawLearn(); drawListen(); drawSpeak(); drawEx();
}
unlockNext(); // quem já tem nota para passar na lição atual
drawMic();
openLesson(Math.min(S.cur, L.length - 1));
go(location.hash.slice(1));

/* ---------- instalar e offline ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferred = e;
  const b = document.createElement('button'); b.className = 'cta'; b.style.marginTop = '0'; b.textContent = 'Instalar o app no celular';
  b.onclick = async () => { deferred.prompt(); await deferred.userChoice; b.remove(); };
  $('#msg').append(b);
});
$('#ver').textContent = 'Versão ' + VERSION + '.';
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, had = !!sw.controller;
  // Procura versão nova ao abrir e sempre que o app volta para a tela.
  sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
  sw.addEventListener('controllerchange', () => {
    if (!had) return; // primeira instalação
    const started = Object.keys(shadowScores).length || [...document.querySelectorAll('input,textarea')].some(x => x.value.trim());
    if (!started) { location.reload(); return; }
    if ($('#upd')) return;
    const b = document.createElement('button'); b.id = 'upd'; b.className = 'cta'; b.textContent = 'Versão nova disponível. Tocar para atualizar';
    b.style.cssText = 'position:fixed;left:12px;right:12px;width:auto;margin:0;z-index:6;bottom:calc(84px + env(safe-area-inset-bottom))';
    b.onclick = () => location.reload(); document.body.append(b);
  });
}
}
