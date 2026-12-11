import { useEffect, useMemo } from 'react';

export function useChime() {
  const sound = useMemo(() => {
    let audio;
    return {
      unlock() {
        try {
          const Context = window.AudioContext ?? window.webkitAudioContext;
          if (Context) audio ??= new Context();
          if (audio?.state === 'suspended') void audio.resume().catch(() => {});
        } catch {}
      },
      play(complete) {
        if (audio?.state !== 'running') return;
        const notes = complete ? [659.25, 880, 1046.5] : [783.99, 1174.66];
        notes.forEach((pitch, index) => {
          const start = audio.currentTime + index * (complete ? .095 : .055);
          const oscillator = audio.createOscillator();
          const envelope = audio.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = pitch;
          envelope.gain.setValueAtTime(.0001, start);
          envelope.gain.exponentialRampToValueAtTime(.08 / (index + 1), start + .012);
          envelope.gain.exponentialRampToValueAtTime(.0001, start + .42);
          oscillator.connect(envelope).connect(audio.destination);
          oscillator.start(start);
          oscillator.stop(start + .43);
        });
      },
      dispose() {
        if (audio && audio.state !== 'closed') void audio.close().catch(() => {});
        audio = undefined;
      },
    };
  }, []);
  useEffect(() => () => sound.dispose(), [sound]);
  return sound;
}
