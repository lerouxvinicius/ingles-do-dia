// Reconhecimento de voz em inglês dentro do aparelho (Moonshine tiny). O áudio não sai do celular.
importScripts('ort.wasm.min.js');
ort.env.wasm.wasmPaths = new URL('./', self.location.href).href;
ort.env.wasm.numThreads = 1;
const LAYERS = 6, HEADS = 8, DIM = 36, START = 1, END = 2;
const FILES = [['encoder_model.onnx', 7937661], ['decoder_model_merged.onnx', 20243286]];
let ready = null;

async function load() {
  const total = FILES.reduce((a, f) => a + f[1], 0); let got = 0;
  const bufs = [];
  for (const [name] of FILES) {
    const r = await fetch(name); if (!r.ok) throw new Error(name + ' ' + r.status);
    const parts = [], rd = r.body.getReader();
    for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; postMessage({type: 'progress', pct: Math.min(99, Math.floor(100 * got / total))}); }
    bufs.push(new Uint8Array(await new Blob(parts).arrayBuffer()));
  }
  const tok = (await import('./llama-tokenizer.js')).default;
  const opt = {executionProviders: ['wasm']};
  return {tok, enc: await ort.InferenceSession.create(bufs[0], opt), dec: await ort.InferenceSession.create(bufs[1], opt)};
}
const prepare = () => ready || (ready = load().catch(e => { ready = null; throw e; }));

async function transcribe(audio) {
  const {tok, enc, dec} = await prepare();
  const hidden = (await enc.run({input_values: new ort.Tensor('float32', audio, [1, audio.length])})).last_hidden_state;
  const past = {};
  for (let i = 0; i < LAYERS; i++) for (const a of ['decoder', 'encoder']) for (const b of ['key', 'value'])
    past[`past_key_values.${i}.${a}.${b}`] = new ort.Tensor('float32', new Float32Array(0), [0, HEADS, 1, DIM]);
  const out = []; let next = START;
  const max = Math.ceil(audio.length / 16000 * 6.5);
  for (let i = 0; i < max; i++) {
    const r = await dec.run({input_ids: new ort.Tensor('int64', BigInt64Array.from([BigInt(next)]), [1, 1]), encoder_hidden_states: hidden, use_cache_branch: new ort.Tensor('bool', [i > 0]), ...past});
    const lg = r.logits.data; next = 0;
    for (let k = 1; k < lg.length; k++) if (lg[k] > lg[next]) next = k;
    if (next === END) break;
    out.push(next);
    for (const k of Object.keys(past)) if (i === 0 || k.includes('.decoder.')) past[k] = r[k.replace('past_key_values', 'present')];
  }
  return tok.decode([START, ...out]).trim();
}
onmessage = async e => {
  const {id, audio} = e.data;
  try { postMessage({type: 'done', id, text: audio ? await transcribe(audio) : (await prepare(), '')}); }
  catch (err) { postMessage({type: 'fail', id, error: String(err && err.message || err)}); }
};
