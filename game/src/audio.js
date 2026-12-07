export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let rainNode = null;
  function unlock() {
    if (context) { if (context.state === 'suspended') context.resume(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context = new Audio();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.2;
    master.connect(context.destination);
  }
  function tone(frequency, duration = .14, type = 'sine', volume = .4, endFrequency = frequency) {
    unlock();
    if (!context) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), context.currentTime + duration);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration);
    osc.connect(gain); gain.connect(master); osc.start(); osc.stop(context.currentTime + duration);
  }
  function noise(duration = .35, volume = .12, filter = 900) {
    unlock();
    if (!context) return;
    const length = Math.floor(context.sampleRate * duration);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    const low = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer; low.type = 'lowpass'; low.frequency.value = filter;
    gain.gain.value = volume; source.connect(low); low.connect(gain); gain.connect(master); source.start();
  }
  return {
    unlock,
    whistle() { tone(920, .22, 'square', .16, 680); tone(840, .22, 'square', .15, 620); },
    kick() { tone(110, .11, 'triangle', .38, 55); noise(.07, .12, 500); },
    pass() { tone(240, .075, 'triangle', .18, 170); },
    save() { tone(460, .18, 'sine', .3, 180); },
    goal() { tone(330, .55, 'sawtooth', .1, 660); tone(494, .65, 'sine', .16, 740); noise(.7, .24, 1500); },
    foul() { tone(680, .32, 'square', .22, 950); },
    setMuted(value) { muted = value; if (master) master.gain.setTargetAtTime(muted ? 0 : .2, context.currentTime, .04); },
    setRain(value) {
      if (!context || (value && rainNode)) return;
      if (!value && rainNode) { rainNode.stop(); rainNode = null; return; }
      if (!value) return;
      const length = context.sampleRate * 2;
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
      const filter = context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1100;
      const gain = context.createGain(); gain.gain.value = .05;
      source.connect(filter); filter.connect(gain); gain.connect(master); source.start(); rainNode = source;
    },
  };
}
