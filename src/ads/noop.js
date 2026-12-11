import React from 'react';

export const ADS_ENABLED = false;
export const BANNER_RESERVE = 0;

export function AdsProvider({ children }) {
  return children;
}

export function useAdsReady() {
  return false;
}

export function AdsBanner() {
  return null;
}

export function useRestartInterstitial() {
  return React.useCallback((continuePlay) => {
    continuePlay();
  }, []);
}
