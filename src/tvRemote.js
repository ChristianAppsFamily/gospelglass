import { TVEventHandler } from 'react-native';

export function subscribeTVRemote(handler) {
  if (typeof TVEventHandler?.addListener !== 'function') return () => {};
  const subscription = TVEventHandler.addListener(handler);
  return () => subscription?.remove?.();
}
