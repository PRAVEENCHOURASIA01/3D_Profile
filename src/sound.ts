// Sound is synthesized locally, only after a user gesture.
let context: AudioContext | undefined,
  master: GainNode | undefined,
  fan: OscillatorNode | undefined;
let sector = -1;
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
export function resonate(index: number) {
  if (!context || !master || !fan || !audible || index === sector) return;
  sector = index;
  const now = context.currentTime;
  fan.frequency.setTargetAtTime(
    [48, 55, 41.2, 61.74, 36.71, 49][index],
    now,
    0.48,
  );
  for (const harmonics of [1, 1.5, 2.01]) {
    const pad = context.createOscillator(),
      volume = context.createGain();
    pad.type = "sine";
    pad.frequency.setValueAtTime(98 * harmonics, now);
    pad.frequency.exponentialRampToValueAtTime(73.42 * harmonics, now + 2.8);
    volume.gain.value = 0.001;
    volume.gain.exponentialRampToValueAtTime(0.42 / harmonics, now + 0.66);
    volume.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
    pad.connect(volume);
    volume.connect(master);
    pad.start();
    pad.stop(now + 3.6);
  }
}
