// all sound is synthesised here, so there are no audio files to download.
// nothing is created until the visitor turns sound on.
let ctx = null;
let master = null;
let wanted = false;
let level = 0.5;

function build() {
	const AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return false;
	ctx = new AC();
	master = ctx.createGain();
	master.gain.value = 0;
	master.connect(ctx.destination);

	// the hum of empty space: a few low, slightly detuned tones that slowly breathe
	const filter = ctx.createBiquadFilter();
	filter.type = 'lowpass';
	filter.frequency.value = 420;
	filter.connect(master);
	for (const [freq, gain, rate] of [
		[55, 0.07, 0.05],
		[82.5, 0.045, 0.08],
		[110.4, 0.028, 0.11],
		[164.8, 0.012, 0.07]
	]) {
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		const lfo = ctx.createOscillator();
		const depth = ctx.createGain();
		osc.frequency.value = freq;
		g.gain.value = gain;
		lfo.frequency.value = rate;
		depth.gain.value = gain * 0.6;
		lfo.connect(depth).connect(g.gain);
		osc.connect(g).connect(filter);
		osc.start();
		lfo.start();
	}
	return true;
}

function ramp() {
	if (!ctx) return;
	master.gain.cancelScheduledValues(ctx.currentTime);
	master.gain.setTargetAtTime(wanted ? level : 0, ctx.currentTime, 0.35);
}

export function setSound(on, volume = level) {
	wanted = on;
	level = volume;
	if (on && !ctx && !build()) return;
	if (on) ctx.resume();
	ramp();
}

// browsers only allow audio after a tap or click, so a saved "on" starts at the first one
export function wake() {
	if (wanted) {
		if (!ctx && !build()) return;
		ctx.resume();
		ramp();
	}
}

function tone(freq, { to = freq, dur = 0.12, gain = 0.08, delay = 0, type = 'sine' } = {}) {
	const t = ctx.currentTime + delay;
	const osc = ctx.createOscillator();
	const g = ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t);
	osc.frequency.exponentialRampToValueAtTime(to, t + dur);
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
	osc.connect(g).connect(master);
	osc.start(t);
	osc.stop(t + dur + 0.02);
}

export function sfx(name) {
	if (!wanted || !ctx) return;
	if (name === 'hover') tone(660, { to: 880, dur: 0.09, gain: 0.045 });
	else if (name === 'click') tone(420, { to: 300, dur: 0.08, gain: 0.06 });
	else if (name === 'open') {
		tone(330, { dur: 0.14, gain: 0.06 });
		tone(495, { dur: 0.2, gain: 0.05, delay: 0.08 });
	} else if (name === 'found') {
		[523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.45, gain: 0.05, delay: i * 0.09 }));
	} else if (name === 'warp') {
		tone(70, { to: 520, dur: 0.6, gain: 0.09, type: 'triangle' });
		tone(520, { to: 90, dur: 0.6, gain: 0.05, delay: 0.55 });
	} else if (name === 'land') tone(520, { to: 90, dur: 0.6, gain: 0.1, type: 'triangle' });
}
