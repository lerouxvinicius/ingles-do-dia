// Reconhecimento de voz em inglês dentro do aparelho (Moonshine tiny). O áudio não sai do celular.
importScripts('voz/ort.wasm.min.js');
ort.env.wasm.wasmPaths = new URL('voz/', self.location.href).href;
ort.env.wasm.numThreads = 1;
const LAYERS = 6, HEADS = 8, DIM = 36, START = 1, END = 2;
const FILES = [['encoder_model.onnx', 7937661], ['decoder_model_merged.onnx', 20243286]];
let ready = null;

async function load() {
  const total = FILES.reduce((a, f) => a + f[1], 0); let got = 0;
  const bufs = [];
  for (const [name] of FILES) {
    const r = await fetch('voz/' + name); if (!r.ok) throw new Error(name + ' ' + r.status);
    const parts = [], rd = r.body.getReader();
    for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; postMessage({type: 'progress', pct: Math.min(99, Math.floor(100 * got / total))}); }
    bufs.push(new Uint8Array(await new Blob(parts).arrayBuffer()));
  }
  const tok = (await import('./voz/llama-tokenizer.js')).default;
  const opt = {executionProviders: ['wasm']};
  return {tok, enc: await ort.InferenceSession.create(bufs[0], opt), dec: await ort.InferenceSession.create(bufs[1], opt)};
}
const prepare = () => ready || (ready = load().catch(e => { ready = null; throw e; }));

function emptyPast() {
  const past = {};
  for (let i = 0; i < LAYERS; i++) for (const a of ['decoder', 'encoder']) for (const b of ['key', 'value'])
    past[`past_key_values.${i}.${a}.${b}`] = new ort.Tensor('float32', new Float32Array(0), [0, HEADS, 1, DIM]);
  return past;
}

// Quanto o som combina com cada palavra da frase pedida (0 = combina; quanto mais negativo, pior).
// Assim um sotaque que faria o texto livre virar outra frase ainda é reconhecido.
async function match(target, hidden, tok, dec) {
  const ids = tok.encode(target);
  const lg = (await dec.run({input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), encoder_hidden_states: hidden, use_cache_branch: new ort.Tensor('bool', [false]), ...emptyPast()})).logits;
  const V = lg.dims[2], d = lg.data, out = []; let word = -1, inside = false;
  for (let i = 1; i < ids.length; i++) {
    let at = -1; // palavra a que este pedaço pertence
    for (const c of tok.vocabById[ids[i]].replace(/▁/g, ' ').toLowerCase()) {
      if (/[a-z0-9']/.test(c)) { if (!inside) { inside = true; word++; } if (at < 0) at = word; } else inside = false;
    }
    if (at < 0) continue;
    const o = (i - 1) * V; let top = -Infinity, sum = 0;
    for (let k = 0; k < V; k++) if (d[o + k] > top) top = d[o + k];
    for (let k = 0; k < V; k++) sum += Math.exp(d[o + k] - top);
    out[at] = Math.min(out[at] ?? 0, d[o + ids[i]] - top - Math.log(sum));
  }
  return out;
}

// force: o modelo às vezes desiste logo no começo; com force ele é obrigado a escrever alguma coisa.
async function transcribe(audio, target, force) {
  const {tok, enc, dec} = await prepare();
  const hidden = (await enc.run({input_values: new ort.Tensor('float32', audio, [1, audio.length])})).last_hidden_state;
  const scores = target ? await match(target, hidden, tok, dec) : null, past = emptyPast();
  const out = []; let next = START;
  const max = Math.ceil(audio.length / 16000 * 6.5);
  for (let i = 0; i < max; i++) {
    const r = await dec.run({input_ids: new ort.Tensor('int64', BigInt64Array.from([BigInt(next)]), [1, 1]), encoder_hidden_states: hidden, use_cache_branch: new ort.Tensor('bool', [i > 0]), ...past});
    const lg = r.logits.data; next = 0; if (force && i < 2) lg[END] = -Infinity;
    for (let k = 1; k < lg.length; k++) if (lg[k] > lg[next]) next = k;
    if (next === END) break;
    out.push(next);
    for (const k of Object.keys(past)) if (i === 0 || k.includes('.decoder.')) past[k] = r[k.replace('past_key_values', 'present')];
  }
  return {text: tok.decode([START, ...out]).trim(), scores};
}
onmessage = async e => {
  const {id, audio, target, force} = e.data;
  try { postMessage({type: 'done', id, ...(audio ? await transcribe(audio, target, force) : (await prepare(), {}))}); }
  catch (err) { postMessage({type: 'fail', id, error: String(err && err.message || err)}); }
};
