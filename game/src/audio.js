// Synthesised sound: an engine note that follows the revs, tyre squeal, start beeps. No files.
export function createAudio() {
  let ac = null, eng = null, engGain = null, squeal = null, squealGain = null;
  function start() {
    if (ac) return;
    try { ac = new AudioContext(); } catch { return; }
    eng = ac.createOscillator(); eng.type = 'sawtooth';
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    engGain = ac.createGain(); engGain.gain.value = 0;
    eng.connect(lp).connect(engGain).connect(ac.destination); eng.start();
    const len = ac.sampleRate;
    const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    squeal = ac.createBufferSource(); squeal.buffer = buf; squeal.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 6;
    squealGain = ac.createGain(); squealGain.gain.value = 0;
    squeal.connect(bp).connect(squealGain).connect(ac.destination); squeal.start();
  }
  function update(car, racing) {
    if (!ac) return;
    const t = ac.currentTime;
    const f = car ? car.speed / car.spec.top : 0;
    const gearF = f < 0.3 ? f / 0.3 : f < 0.6 ? (f - 0.3) / 0.3 : (f - 0.6) / 0.4;
    eng.frequency.setTargetAtTime(55 + gearF * 90 + f * 60 + (car && car.rev ? car.rev * 70 : 0), t, 0.05);
    engGain.gain.setTargetAtTime(racing ? 0.06 + f * 0.05 : 0, t, 0.1);
    squealGain.gain.setTargetAtTime(racing && car && (car.drift || car.scrape > 0) ? 0.05 : 0, t, 0.05);
  }
  function beep(freq, dur = 0.18) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = freq; g.gain.value = 0.08;
    g.gain.setTargetAtTime(0, ac.currentTime + dur * 0.6, 0.03);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  }
  return { start, update, beep };
}
