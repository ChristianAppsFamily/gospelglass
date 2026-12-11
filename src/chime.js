import { useMemo } from 'react';
import { useAudioPlayer } from 'expo-audio';

export function useChime() {
  const catchPlayer = useAudioPlayer(require('../assets/catch.wav'));
  const winPlayer = useAudioPlayer(require('../assets/complete.wav'));
  return useMemo(() => ({
    unlock() {},
    play(complete) {
      const player = complete ? winPlayer : catchPlayer;
      void player.seekTo(0).then(() => player.play()).catch(() => {});
    },
  }), [catchPlayer, winPlayer]);
}
