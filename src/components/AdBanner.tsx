import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { THEME } from '../constants/theme';

// Google test banner IDs — replace with real IDs from AdMob dashboard
const BANNER_ID = Platform.select({
  ios: 'ca-app-pub-3940256099942544/2934735716',
  android: 'ca-app-pub-3940256099942544/6300978111',
  default: 'ca-app-pub-3940256099942544/6300978111',
});

export function AdBanner() {
  const [AdComponent, setAdComponent] = useState<React.ComponentType<any> | null>(null);

  useEffect(() => {
    // Lazy-load to avoid crashes if AdMob native module isn't linked in Expo Go
    let isMounted = true;
    import('react-native-google-mobile-ads')
      .then(mod => {
        if (!isMounted) return;

        // Request consent / initialize
        const { BannerAd, BannerAdSize, MobileAds } = mod;
        MobileAds().initialize().catch(() => {});

        function Banner() {
          return (
            <BannerAd
              unitId={BANNER_ID!}
              size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
              requestOptions={{ requestNonPersonalizedAdsOnly: true }}
            />
          );
        }
        setAdComponent(() => Banner);
      })
      .catch(() => {
        // AdMob not available (Expo Go / dev) — render nothing
      });

    return () => { isMounted = false; };
  }, []);

  if (!AdComponent) return <View style={styles.placeholder} />;

  return (
    <View style={styles.container}>
      <AdComponent />
    </View>
  );
}

// Interstitial helper — call after game ends
export async function showInterstitial() {
  try {
    const { InterstitialAd, AdEventType } = await import('react-native-google-mobile-ads');
    const interstitialId = Platform.select({
      ios: 'ca-app-pub-3940256099942544/4411468910',
      android: 'ca-app-pub-3940256099942544/1033173712',
      default: 'ca-app-pub-3940256099942544/1033173712',
    })!;

    const ad = InterstitialAd.createForAdRequest(interstitialId, {
      requestNonPersonalizedAdsOnly: true,
    });

    await new Promise<void>((resolve, reject) => {
      const unsub1 = ad.addAdEventListener(AdEventType.LOADED, () => {
        unsub1();
        ad.show().then(resolve).catch(reject);
      });
      const unsub2 = ad.addAdEventListener(AdEventType.ERROR, (e: any) => {
        unsub2();
        reject(e);
      });
      ad.load();
    });
  } catch {
    // Swallow — ads optional
  }
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: THEME.colors.background,
  },
  placeholder: {
    height: 50,
  },
});
