import { Platform } from 'react-native';
import * as noop from './noop';

const ads = Platform.isTV ? noop : require('./mobile');

export const ADS_ENABLED = ads.ADS_ENABLED;
export const BANNER_RESERVE = ads.BANNER_RESERVE;
export const AdsProvider = ads.AdsProvider;
export const AdsBanner = ads.AdsBanner;
export const useAdsReady = ads.useAdsReady;
export const useRestartInterstitial = ads.useRestartInterstitial;
