import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import mobileAds, {
  AdsConsent,
  BannerAd,
  BannerAdSize,
  useInterstitialAd,
} from 'react-native-google-mobile-ads';
import { bannerUnitId, interstitialUnitId } from './ids';

export const ADS_ENABLED = true;
export const BANNER_RESERVE = 50;

const AdsReadyContext = React.createContext(false);

function useInitializeAds() {
  const [ready, setReady] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    let mounted = true;

    async function startAds() {
      if (started.current) return;
      const { canRequestAds } = await AdsConsent.getConsentInfo().catch(() => ({ canRequestAds: true }));
      if (!canRequestAds || started.current || !mounted) return;
      started.current = true;

      if (Platform.OS === 'ios') {
        try {
          const gdprApplies = await AdsConsent.getGdprApplies();
          const purposeConsents = gdprApplies ? await AdsConsent.getPurposeConsents() : '1';
          if (!gdprApplies || purposeConsents.startsWith('1')) {
            await requestTrackingPermissionsAsync();
          }
        } catch {
          await requestTrackingPermissionsAsync().catch(() => {});
        }
      }

      try {
        await mobileAds().initialize();
      } catch {
        // Play continues without ads if initialization fails.
      }
      if (mounted) setReady(true);
    }

    AdsConsent.gatherConsent()
      .then(startAds)
      .catch(() => { void startAds(); });
    void startAds();

    return () => { mounted = false; };
  }, []);

  return ready;
}

export function AdsProvider({ children }) {
  const ready = useInitializeAds();
  return <AdsReadyContext.Provider value={ready}>{children}</AdsReadyContext.Provider>;
}

export function useAdsReady() {
  return React.useContext(AdsReadyContext);
}

export function AdsBanner({ visible, width, onHeight }) {
  const ready = useAdsReady();
  if (!ready || !visible) return null;

  return (
    <View style={{ width, alignItems: 'center', overflow: 'hidden' }}>
      <BannerAd
        unitId={bannerUnitId()}
        size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: false }}
        onAdLoaded={(payload) => {
          onHeight?.(payload?.height ?? BANNER_RESERVE);
        }}
        onAdFailedToLoad={() => onHeight?.(0)}
      />
    </View>
  );
}

export function useRestartInterstitial() {
  const ready = useAdsReady();
  const pending = useRef(null);
  const { status, show, load } = useInterstitialAd({
    adUnitId: interstitialUnitId(),
    autoLoad: ready,
  });

  useEffect(() => {
    if (status === 'closed') {
      const next = pending.current;
      pending.current = null;
      next?.();
      load();
    }
  }, [status, load]);

  return useCallback((continuePlay) => {
    if (status === 'loaded') {
      pending.current = continuePlay;
      show();
      return;
    }
    continuePlay();
  }, [show, status]);
}
