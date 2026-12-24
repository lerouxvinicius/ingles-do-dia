// Captação de som pelo próprio app: escolhe o microfone, detecta a fala e reconhece o inglês no aparelho.
window.AppMic = (() => {
  const supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.Worker && window.WebAssembly);
  const NAMES = [[/bluetooth/i, 'Fone Bluetooth'], [/speakerphone/i, 'Viva-voz do celular'], [/earpiece/i, 'Microfone de ligação do celular'], [/wired|usb/i, 'Fone com fio']];
  const nice = l => (NAMES.find(n => n[0].test(l)) || [0, l || 'Microfone'])[1];
  const stopStream = s => s && s.getTracks().forEach(t => t.stop());
  const open = id => navigator.mediaDevices.getUserMedia({audio: Object.assign({echoCancellation: true, noiseSuppression: true, autoGainControl: true}, id ? {deviceId: {exact: id}} : {})});
  const code = e => ({NotAllowedError: 'not-allowed', SecurityError: 'not-allowed', NotFoundError: 'audio-capture', NotReadableError: 'audio-capture', AbortError: 'audio-capture', OverconstrainedError: 'mic-gone'}[e && e.name] || 'audio-capture');

  // Os nomes dos microfones só aparecem depois da permissão.
  async function devices(ask) {
    if (ask) stopStream(await open());
    const all = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
    const real = all.filter(d => d.deviceId && !['default', 'communications'].includes(d.deviceId));
    return (real.length ? real : all).map(d => ({id: d.deviceId, label: d.label, name: nice(d.label)}));
  }

  const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
    constructor() { super(); this.b = new Float32Array(1024); this.n = 0; }
    process(i) { const c = i[0][0]; if (c) for (const x of c) { this.b[this.n++] = x; if (this.n === 1024) { this.port.postMessage(this.b); this.b = new Float32Array(1024); this.n = 0; } } return true; }
  });`;
  // Entrega blocos de som a 16 kHz para onBlock(bloco, volume) até onBlock devolver true ou alguém chamar stop().
  async function capture(id, ctx, onBlock) {
    const stream = await open(id);
    let src, node; const worklet = !!ctx.audioWorklet;
    let end, over = false; const done = new Promise(r => { end = r; });
    const take = b => { if (over) return; let s = 0; for (const x of b) s += x * x; if (onBlock(b, Math.sqrt(s / b.length))) { over = true; end(); } };
    try {
      src = ctx.createMediaStreamSource(stream);
      if (worklet) { // grava fora da tela principal: não perde som quando o celular está ocupado
        const url = URL.createObjectURL(new Blob([TAP], {type: 'text/javascript'}));
        await ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
        node = new AudioWorkletNode(ctx, 'tap'); node.port.onmessage = e => take(e.data);
      } else { node = ctx.createScriptProcessor(1024, 1, 1); node.onaudioprocess = e => take(new Float32Array(e.inputBuffer.getChannelData(0))); }
    } catch (e) { stopStream(stream); throw e; }
    stream.getTracks()[0].onended = () => end();
    src.connect(node); node.connect(ctx.destination);
    return {stop: () => end(), done: done.then(() => { over = true; src.disconnect(); node.disconnect(); stopStream(stream); })};
  }
  const newCtx = () => { const c = new (window.AudioContext || window.webkitAudioContext)({sampleRate: 16000}); c.resume(); return c; };
  const heard = vols => { const s = [...vols].sort((a, b) => a - b), floor = s[Math.floor(s.length * .1)] || 0, top = s[Math.floor(s.length * .95)] || 0; return top > Math.max(.006, floor * 3) ? top : 0; };

  // Ouve um microfone por alguns segundos. Devolve o volume da voz, ou 0 se não captou nada.
  async function test(id, ms, onLevel) {
    const ctx = newCtx(), vols = [];
    try {
      const c = await capture(id, ctx, (b, v) => { vols.push(v); onLevel(v); return false; });
      setTimeout(c.stop, ms); await c.done; return heard(vols);
    } finally { ctx.close(); }
  }

  /* reconhecimento */
  let w = null, seq = 0; const jobs = {}; let onPct = null;
  function call(audio, target) {
    if (!w) {
      w = new Worker('voz-worker.js');
      w.onmessage = e => {
        const m = e.data; if (m.type === 'progress') { onPct && onPct(m.pct); return; }
        const j = jobs[m.id]; delete jobs[m.id]; if (j) m.type === 'done' ? j[0](m) : j[1](new Error(m.error));
      };
      w.onerror = () => { Object.keys(jobs).forEach(k => { jobs[k][1](new Error('worker')); delete jobs[k]; }); w.terminate(); w = null; };
    }
    return new Promise((ok, no) => { const id = ++seq; jobs[id] = [ok, no]; w.postMessage({id, audio, target}); });
  }
  let loaded = false;
  async function prepare(pct) { onPct = pct || null; await call(null); loaded = true; }

  const RATE = 16000, BLK = 1024, sec = s => Math.round(s * RATE / BLK);
  // Grava uma fala: começa quando há voz e termina depois de 1,8 s de silêncio (ou no stop).
  function listen(want, target, cb) {
    const ctx = newCtx(); let cap = null, stopped = false;
    const blocks = [], vols = []; let first = -1, last = -1, live = false, any = false, wait = 0;
    (async () => {
      try {
        if (!loaded) await prepare(p => cb.info('Baixando o reconhecimento de voz: ' + p + '%'));
        if (stopped) return cb.end('', '');
        cb.info('Ligando o microfone…');
        const list = await devices(false), dev = list.find(d => d.id === want.id) || list.find(d => d.label && d.label === want.label);
        if (!dev && list.some(d => d.label)) return cb.end('', 'mic-gone');
        cap = await capture(dev ? dev.id : want.id, ctx, (b, v) => {
          any = any || v > 0;
          if (!live) { if (!any && ++wait < sec(1.5)) return false; live = true; cb.info('Ouvindo… Fale agora.'); } // o fone demora a ligar
          blocks.push(b); vols.push(v);
          const recent = vols.slice(-sec(6)).sort((a, z) => a - z), floor = recent[Math.floor(recent.length * .1)];
          if (v > Math.max(.006, Math.min(floor * 3, .05))) { if (first < 0) first = vols.length - 1; last = vols.length - 1; }
          cb.level && cb.level(v);
          return first < 0 ? vols.length > sec(8) : vols.length - last > sec(1.8) || vols.length > sec(15);
        });
        if (stopped) cap.stop();
        await cap.done; cb.off();
        if (!any) return cb.end('', stopped ? '' : 'mic-silent');
        if (first < 0) return cb.end('', 'no-speech');
        cb.info('Entendendo…');
        // O modelo erra com silêncio sobrando: deixa só uma pequena margem e tenta de novo mais justo se vier vazio.
        let text = '', scores = null, sum = -Infinity, clip = null;
        for (const m of [.3, .1]) {
          const part = blocks.slice(Math.max(0, first - sec(m)), last + 1 + sec(m)), a = new Float32Array(part.length * BLK);
          part.forEach((b, i) => a.set(b, i * BLK));
          let peak = 0; for (const x of a) peak = Math.max(peak, Math.abs(x)); for (let i = 0; i < a.length; i++) a[i] *= .9 / peak;
          const r = await call(a, target); clip = clip || a; text = text || r.text;
          const q = r.scores ? r.scores.reduce((x, y) => x + y, 0) : 0; if (r.scores && q > sum) { sum = q; scores = r.scores; }
          if (r.text) break;
        }
        cb.end(text, text || scores ? '' : 'no-speech', scores, clip);
      } catch (e) { cb.off(); cb.end('', e instanceof DOMException ? code(e) : 'model'); }
      finally { ctx.close(); }
    })();
    return {stop: () => { stopped = true; cap && cap.stop(); }};
  }
  function play(clip) {
    const ctx = new AudioContext(), b = ctx.createBuffer(1, clip.length, RATE), s = ctx.createBufferSource();
    b.copyToChannel(clip, 0); s.buffer = b; s.connect(ctx.destination); s.onended = () => ctx.close(); s.start();
  }
  return {play, supported, devices, test, listen, prepare, code};
})();
