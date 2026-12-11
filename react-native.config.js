const excludeAds = process.env.EXPO_TV === '1';

module.exports = {
  dependencies: excludeAds
    ? {
      'react-native-google-mobile-ads': {
        platforms: {
          ios: null,
          android: null,
        },
      },
    }
    : {},
};
