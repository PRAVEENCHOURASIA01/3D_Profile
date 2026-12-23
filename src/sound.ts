// All audio is synthesized locally. The first context is created inside the menu gesture.
let context: AudioContext | undefined,
  master: GainNode | undefined,
  fan: OscillatorNode | undefined;
let sector = -1,
  above = false;
export let audible = false;
export function toggleSound() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    fan = context.createOscillator();
    fan.frequency.value = 52;
    fan.connect(master);
    fan.start();
    const data = context.createBuffer(
      1,
      context.sampleRate * 2,
      context.sampleRate,
    );
    const samples = data.getChannelData(0);
    for (let j = 0; j < samples.length; j++) samples[j] = Math.random() - 0.5;
    const noise = context.createBufferSource(),
      filter = context.createBiquadFilter();
    noise.buffer = data;
    noise.loop = true;
    filter.frequency.value = 670;
    noise.connect(filter);
    filter.connect(master);
    noise.start();
  }
  audible = !audible;
  master!.gain.setTargetAtTime(audible ? 0.043 : 0, context.currentTime, 0.05);
  if (audible) void context.resume();
  try {
    localStorage.setItem("soundMuted", String(!audible));
  } catch {
    /* optional */
  }
}
export function pauseAudio() {
  if (!context) return;
  if (document.hidden) void context.suspend();
  else if (audible) void context.resume();
}
export function shutdown() {
  if (context) void context.close();
  context = master = fan = undefined;
  audible = false;
}
export function resonate(index: number, clock: number) {
  if (!context || !master || !fan || !audible) return;
  const strike = clock >= 3.67 && !above && clock < 4;
  above = clock >= 3.67;
  if (index === sector && !strike) return;
  sector = index;
  const now = context.currentTime;
  fan.frequency.setTargetAtTime(48 + index * 4, now, 0.38);
  const sound = context.createOscillator(),
    envelope = context.createGain();
  sound.type = "triangle";
  sound.frequency.value = strike ? 154 : 620;
  sound.frequency.exponentialRampToValueAtTime(strike ? 38 : 113, now + 0.09);
  envelope.gain.value = strike ? 5 : 1.1;
  envelope.gain.exponentialRampToValueAtTime(
    0.001,
    now + (strike ? 0.45 : 0.13),
  );
  sound.connect(envelope);
  envelope.connect(master);
  sound.start();
  sound.stop(now + 0.48);
}
