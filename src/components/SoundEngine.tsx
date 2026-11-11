import { useEffect, useRef } from "react";

// Locally synthesized ambience: no network request, recording, or audio asset licensing.
export function useSoundEngine(
  playing: boolean,
  volume: number,
  preset: string,
  ducked: boolean,
) {
  const context = useRef<AudioContext | null>(null);
  const gain = useRef<GainNode | null>(null);
  useEffect(() => {
    if (!playing) {
      void context.current?.suspend();
      return;
    }
    const audio = new AudioContext();
    context.current = audio;
    const buffer = audio.createBuffer(
      1,
      audio.sampleRate * 4,
      audio.sampleRate,
    );
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + white * 0.02) / 1.02;
      data[i] = preset === "rain" ? white * 0.25 : last * 3.5;
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value =
      preset === "rain" ? 2200 : preset === "forest" ? 700 : 350;
    const master = audio.createGain();
    master.gain.value = 0;
    gain.current = master;
    source.connect(filter);
    filter.connect(master);
    master.connect(audio.destination);
    source.start();
    void audio.resume();
    return () => {
      source.stop();
      void audio.close();
      context.current = null;
      gain.current = null;
    };
  }, [playing, preset]);
  useEffect(() => {
    if (context.current && gain.current)
      gain.current.gain.setTargetAtTime(
        playing ? (volume / 100) * (ducked ? 0.12 : 0.65) : 0,
        context.current.currentTime,
        0.3,
      );
  }, [playing, volume, preset, ducked]);
}
