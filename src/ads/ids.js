import { Platform } from 'react-native';

const PRODUCTION = {
  ios: {
    banner: 'ca-app-pub-3002325591150738/4375451470',
    interstitial: 'ca-app-pub-3002325591150738/6216688746',
  },
  android: {
    banner: 'ca-app-pub-3002325591150738/3992308091',
    interstitial: 'ca-app-pub-3002325591150738/3315193232',
  },
};

const TEST = {
  banner: 'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  adaptiveBanner: 'ca-app-pub-3940256099942544/9214589741',
};

const platform = Platform.OS === 'ios' ? 'ios' : 'android';

export function bannerUnitId() {
  if (__DEV__) return TEST.adaptiveBanner;
  return PRODUCTION[platform].banner;
}

export function interstitialUnitId() {
  if (__DEV__) return TEST.interstitial;
  return PRODUCTION[platform].interstitial;
}
