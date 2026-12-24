// Captação de som pelo próprio app: escolhe o microfone, detecta a fala e reconhece o inglês no aparelho.
window.AppMic = (() => {
  const supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.Worker && window.WebAssembly && window.MediaRecorder);
  const NAMES = [[/bluetooth/i, 'Fone Bluetooth'], [/speakerphone/i, 'Viva-voz do celular'], [/earpiece/i, 'Microfone de ligação do celular'], [/wired|usb/i, 'Fone com fio']];
  const nice = l => (NAMES.find(n => n[0].test(l)) || [0, l || 'Microfone'])[1];
  const stopStream = s => s && s.getTracks().forEach(t => t.stop());
  // raw: som puro, sem os filtros de ruído e eco do celular, que às vezes picotam a voz.
  const open = (id, raw) => navigator.mediaDevices.getUserMedia({audio: Object.assign({echoCancellation: !raw, noiseSuppression: !raw, autoGainControl: !raw}, id ? {deviceId: {exact: id}} : {})});
  const code = e => ({NotAllowedError: 'not-allowed', SecurityError: 'not-allowed', NotFoundError: 'audio-capture', NotReadableError: 'audio-capture', AbortError: 'audio-capture', OverconstrainedError: 'mic-gone'}[e && e.name] || 'audio-capture');

  // Os nomes dos microfones só aparecem depois da permissão.
  async function devices(ask) {
    if (ask) stopStream(await navigator.mediaDevices.getUserMedia({audio: true}));
    const all = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
    const real = all.filter(d => d.deviceId && !['default', 'communications'].includes(d.deviceId));
    return (real.length ? real : all).map(d => ({id: d.deviceId, label: d.label, name: nice(d.label)}));
  }

  /* reconhecimento */
  let w = null, seq = 0; const jobs = {}; let onPct = null;
  function call(audio, target, force) {
    if (!w) {
      w = new Worker('voz-worker.js');
      w.onmessage = e => {
        const m = e.data; if (m.type === 'progress') { onPct && onPct(m.pct); return; }
        const j = jobs[m.id]; delete jobs[m.id]; if (j) m.type === 'done' ? j[0](m) : j[1](new Error(m.error));
      };
      w.onerror = () => { Object.keys(jobs).forEach(k => { jobs[k][1](new Error('worker')); delete jobs[k]; }); w.terminate(); w = null; };
    }
    return new Promise((ok, no) => { const id = ++seq; jobs[id] = [ok, no]; w.postMessage({id, audio, target, force}); });
  }
  let loaded = false;
  async function prepare(pct) { onPct = pct || null; await call(null); loaded = true; }

  const RATE = 16000, STEP = 50;
  const pctl = (list, p) => { const s = [...list].sort((a, b) => a - b); return s[Math.floor((s.length - 1) * p)] || 0; };
  const rms = b => { let s = 0; for (const x of b) s += x * x; return Math.sqrt(s / b.length); };
  const gate = vols => Math.max(.003, Math.min(pctl(vols, .1) * 2.5, pctl(vols, .95) * .5, .05)); // acima disso é voz
  const varies = vols => pctl(vols, .95) > Math.max(.003, pctl(vols, .1) * 1.8); // não é só ruído constante

  // Quem grava é o MediaRecorder, direto do microfone. O AudioContext só mede o volume, então um engasgo do celular não corta a gravação.
  async function record(id, raw, watch) {
    const stream = await open(id, raw); let ctx, timer;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'playback'}); ctx.resume().catch(() => {});
      const an = ctx.createAnalyser(), hp = ctx.createBiquadFilter(), buf = new Float32Array(an.fftSize = 2048);
      hp.type = 'highpass'; hp.frequency.value = 80; ctx.createMediaStreamSource(stream).connect(hp).connect(an);
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t));
      const mr = new MediaRecorder(stream, Object.assign({audioBitsPerSecond: 128000}, type ? {mimeType: type} : {})), parts = [];
      mr.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      const ended = new Promise((ok, no) => { mr.onstop = ok; mr.onerror = e => no(e.error || new DOMException('', 'AbortError')); });
      const stop = () => { clearInterval(timer); if (mr.state !== 'inactive') mr.stop(); };
      mr.start(); stream.getTracks()[0].onended = stop;
      timer = setInterval(() => { an.getFloatTimeDomainData(buf); if (watch(rms(buf), stop)) stop(); }, STEP);
      await ended;
      return await new Blob(parts, {type: mr.mimeType}).arrayBuffer();
    } finally { clearInterval(timer); stopStream(stream); ctx && ctx.close(); }
  }

  // Som gravado -> 16 kHz, sem ronco grave.
  async function decode(data) {
    const raw = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(data);
    const o = new OfflineAudioContext(1, raw.length, RATE), s = o.createBufferSource(), hp = o.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 80; s.buffer = raw; s.connect(hp).connect(o.destination); s.start();
    return (await o.startRendering()).getChannelData(0);
  }
  // Trecho com voz, com uma margem em segundos, no volume que o modelo espera.
  function trim(x, margin) {
    const N = 320, vols = []; for (let i = 0; i + N <= x.length; i += N) vols.push(rms(x.subarray(i, i + N)));
    const g = gate(vols), a = vols.findIndex(v => v > g); if (a < 0 || !varies(vols)) return null;
    const z = vols.findLastIndex(v => v > g), m = margin * RATE, out = x.slice(Math.max(0, a * N - m), Math.min(x.length, (z + 1) * N + m));
    const top = pctl(out.map(Math.abs), .999) || 1; for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i] * .85 / top));
    return out;
  }

  // Grava uma fala: começa quando há voz e termina depois de 1,8 s de silêncio (ou no stop).
  function listen(want, target, cb) {
    let halt = null, stopped = false;
    (async () => {
      try {
        if (!loaded) await prepare(p => cb.info('Baixando o reconhecimento de voz: ' + p + '%'));
        if (stopped) return cb.end('', '');
        cb.info('Ligando o microfone…');
        const list = await devices(false), dev = list.find(d => d.id === want.id) || list.find(d => d.label && d.label === want.label);
        if (!dev && list.some(d => d.label)) return cb.end('', 'mic-gone');
        const vols = []; let first = -1, last = -1, live = false, any = false, wait = 0;
        const calm = target ? 1800 : 3000, most = target ? 15000 : 30000; // resposta livre: mais tempo para pensar
        const data = await record(dev ? dev.id : want.id, want.raw, (v, stop) => {
          halt = stop; if (stopped) return true;
          any = any || v > 0;
          if (!live) { if (!any && ++wait < 1500 / STEP) return false; live = true; cb.info(cb.say || 'Ouvindo… Fale agora.'); } // o fone demora a ligar
          vols.push(v); cb.level && cb.level(v);
          const near = vols.slice(-6000 / STEP);
          if (varies(near) && v > gate(near)) { if (first < 0) first = vols.length; last = vols.length; }
          return first < 0 ? vols.length > (cb.patience || (target ? 8000 : 15000)) / STEP : vols.length - last > calm / STEP || vols.length > most / STEP;
        });
        cb.off();
        if (!any) return cb.end('', stopped ? '' : 'mic-silent');
        cb.info('Entendendo…');
        // O modelo erra com silêncio sobrando: deixa só uma pequena margem e tenta de novo mais justo se vier vazio.
        const x = await decode(data); let text = '', scores = null, sum = -Infinity, clip = null;
        for (const [m, force] of target ? [[.3], [.1]] : [[.3], [.1], [.3, true]]) {
          const a = trim(x, m); if (!a) break;
          const r = await call(a, target, force); clip = clip || a; text = text || r.text;
          const q = r.scores ? r.scores.reduce((p, y) => p + y, 0) : 0; if (r.scores && q > sum) { sum = q; scores = r.scores; }
          if (r.text) break;
        }
        cb.end(text, text || scores ? '' : clip ? 'no-words' : 'no-speech', scores, clip);
      } catch (e) { cb.off(); cb.end('', e instanceof DOMException ? code(e) : 'model'); }
    })();
    return {stop: () => { stopped = true; halt && halt(); }};
  }

  // Testa um microfone com uma frase conhecida. fit: 0 = som perfeito; quanto mais negativo, pior chegou a voz. null = não ouviu.
  const TEST = 'One, two, three, four, five.';
  const test = (dev, raw, info, level) => new Promise(ok => listen({id: dev.id, label: dev.label, raw}, TEST, {info, level, off() {}, say: 'Diga agora: one, two, three, four, five', patience: 6000,
    end: (text, err, s, clip) => ok({err, clip, raw, fit: s ? s.reduce((a, b) => a + Math.max(b, -12), 0) / s.length : null})}));
  function play(clip) {
    const ctx = new AudioContext(), b = ctx.createBuffer(1, clip.length, RATE), s = ctx.createBufferSource();
    b.copyToChannel(clip, 0); s.buffer = b; s.connect(ctx.destination); s.onended = () => ctx.close(); s.start();
  }
  // Nota de cada palavra de um texto em relação a um som já gravado.
  const score = async (clip, text) => { if (!loaded) await prepare(); return (await call(clip.slice(), text)).scores; };
  return {score, play, supported, devices, test, listen, prepare, code};
})();
