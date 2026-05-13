"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export default function HorrorBGM() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);
  const startedRef = useRef(false);

  const startAudio = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.12;
    master.connect(ctx.destination);
    gainRef.current = master;

    // Layer 1: Deep drone (low rumble)
    const drone = ctx.createOscillator();
    drone.type = "sawtooth";
    drone.frequency.value = 55;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.3;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 120;
    drone.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(master);
    drone.start();

    // Slow LFO on drone pitch
    const droneLfo = ctx.createOscillator();
    droneLfo.frequency.value = 0.05;
    const droneLfoGain = ctx.createGain();
    droneLfoGain.gain.value = 3;
    droneLfo.connect(droneLfoGain);
    droneLfoGain.connect(drone.frequency);
    droneLfo.start();

    // Layer 2: Eerie pad (dissonant chord)
    const pad1 = ctx.createOscillator();
    pad1.type = "sine";
    pad1.frequency.value = 220;
    const pad2 = ctx.createOscillator();
    pad2.type = "sine";
    pad2.frequency.value = 233.08; // minor second - dissonant
    const pad3 = ctx.createOscillator();
    pad3.type = "sine";
    pad3.frequency.value = 329.63; // tritone area
    const padGain = ctx.createGain();
    padGain.gain.value = 0.08;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 800;
    [pad1, pad2, pad3].forEach((p) => {
      p.connect(padFilter);
      p.start();
    });
    padFilter.connect(padGain);
    padGain.connect(master);

    // Slow volume swell on pad
    const padLfo = ctx.createOscillator();
    padLfo.frequency.value = 0.08;
    const padLfoGain = ctx.createGain();
    padLfoGain.gain.value = 0.06;
    padLfo.connect(padLfoGain);
    padLfoGain.connect(padGain.gain);
    padLfo.start();

    // Layer 3: Wind noise
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 400;
    noiseFilter.Q.value = 0.5;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.15;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();

    // Sweep the noise filter for wind effect
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.03;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 300;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(noiseFilter.frequency);
    windLfo.start();

    // Layer 4: Random creepy whisper ticks
    function scheduleCreak() {
      const delay = 3 + Math.random() * 8;
      setTimeout(() => {
        if (!ctxRef.current || ctxRef.current.state === "closed") return;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = 800 + Math.random() * 2000;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5 + Math.random() * 1);
        osc.connect(g);
        g.connect(master);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 2);
        scheduleCreak();
      }, delay * 1000);
    }
    scheduleCreak();

    // Reverb via convolver (simple impulse)
    const reverbLen = ctx.sampleRate * 3;
    const reverbBuf = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = reverbBuf.getChannelData(ch);
      for (let i = 0; i < reverbLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLen, 2.5);
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = reverbBuf;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.3;
    master.connect(convolver);
    convolver.connect(reverbGain);
    reverbGain.connect(ctx.destination);

    nodesRef.current = [drone, droneLfo, pad1, pad2, pad3, padLfo, noise, windLfo];
    setPlaying(true);
  }, []);

  useEffect(() => {
    return () => {
      if (ctxRef.current && ctxRef.current.state !== "closed") {
        ctxRef.current.close();
      }
    };
  }, []);

  const toggleMute = () => {
    if (!gainRef.current) return;
    if (muted) {
      gainRef.current.gain.linearRampToValueAtTime(0.12, (ctxRef.current?.currentTime || 0) + 0.3);
    } else {
      gainRef.current.gain.linearRampToValueAtTime(0, (ctxRef.current?.currentTime || 0) + 0.3);
    }
    setMuted(!muted);
  };

  if (!playing) {
    return (
      <button
        onClick={startAudio}
        className="fixed bottom-4 right-4 z-50 w-10 h-10 rounded-full bg-black/80 border border-red-900/40 flex items-center justify-center text-lg active:scale-90 transition-transform shadow-lg shadow-red-950/30 animate-pulse"
        aria-label="BGM 재생"
      >
        🔇
      </button>
    );
  }

  return (
    <button
      onClick={toggleMute}
      className="fixed bottom-4 right-4 z-50 w-10 h-10 rounded-full bg-black/80 border border-red-900/40 flex items-center justify-center text-lg active:scale-90 transition-transform shadow-lg shadow-red-950/30"
      aria-label={muted ? "BGM 켜기" : "BGM 끄기"}
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
