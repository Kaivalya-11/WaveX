import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Headphones, LogIn, Mic2, Moon, Sparkles, Sun } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { COVERS } from '../lib/mediaAssets';
import { FONT_SANS, FONT_SERIF, getCardStyle, RADIUS, SPACING } from '../theme/tokens';

interface LoginScreenProps {
  onSkip: () => void;
}

export function LoginScreen({ onSkip }: LoginScreenProps) {
  const { signInWithGoogle, authLoading, authError } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const cardStyle = getCardStyle(colors);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={styles.topRow}>
        <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>WELCOME TO</Text>
        <TouchableOpacity
          style={[
            styles.themeBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={toggleTheme}
        >
          {isDark ? (
            <Sun size={18} color={colors.accent} />
          ) : (
            <Moon size={18} color={colors.accent} />
          )}
        </TouchableOpacity>
      </View>

      <Animated.View
        style={[
          styles.main,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Editorial Brand Wordmark */}
        <Text style={[styles.wordmark, { color: colors.text }]}>WaveX</Text>

        {/* Stacked 3D Coverflow Showcase */}
        <View style={styles.showcaseWrap}>
          <View
            style={[
              styles.sideCover,
              styles.leftCover,
              cardStyle,
              { backgroundColor: colors.surface, borderColor: colors.boxColors[0] },
            ]}
          >
            <Image source={{ uri: COVERS.forAReason }} style={styles.coverImg} />
          </View>

          <View
            style={[
              styles.sideCover,
              styles.rightCover,
              cardStyle,
              { backgroundColor: colors.surface, borderColor: colors.boxColors[2] },
            ]}
          >
            <Image source={{ uri: COVERS.wavy }} style={styles.coverImg} />
          </View>

          <View
            style={[
              styles.centerCover,
              cardStyle,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image source={{ uri: COVERS.illuminati }} style={styles.coverImg} />
          </View>
        </View>

        {/* Headline & Feature Pills */}
        <View style={styles.copyBlock}>
          <Text style={[styles.headline, { color: colors.text }]}>
            Your music, synced everywhere.
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Stream high-definition audio, follow real-time synced lyrics, and carry your playlists across devices.
          </Text>

          <View style={styles.pillsRow}>
            <View style={[styles.featurePill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Headphones size={13} color={colors.accent} />
              <Text style={[styles.featureText, { color: colors.text }]}>Hi-Res</Text>
            </View>
            <View style={[styles.featurePill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Mic2 size={13} color={colors.accent} />
              <Text style={[styles.featureText, { color: colors.text }]}>Live Lyrics</Text>
            </View>
            <View style={[styles.featurePill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Sparkles size={13} color={colors.accent} />
              <Text style={[styles.featureText, { color: colors.text }]}>Cloud Sync</Text>
            </View>
          </View>
        </View>

        {/* Sign-In Card */}
        <View style={[styles.authCard, cardStyle, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={[styles.googleBtn, { backgroundColor: colors.accent }]}
            activeOpacity={0.85}
            onPress={signInWithGoogle}
            disabled={authLoading}
          >
            {authLoading ? (
              <ActivityIndicator size="small" color={colors.textOnAccent} />
            ) : (
              <>
                <LogIn size={18} color={colors.textOnAccent} />
                <Text style={[styles.googleBtnText, { color: colors.textOnAccent }]}>
                  Continue with Google
                </Text>
              </>
            )}
          </TouchableOpacity>

          {authError && (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {authError}
            </Text>
          )}

          <TouchableOpacity style={styles.skipBtn} onPress={onSkip} activeOpacity={0.7}>
            <Text style={[styles.skipText, { color: colors.textMuted }]}>
              Skip for now • Continue as Guest
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
  },
  eyebrow: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
  },
  wordmark: {
    fontFamily: FONT_SERIF,
    fontSize: 36,
    fontWeight: '700',
    fontStyle: 'italic',
    paddingHorizontal: 6,
  },
  showcaseWrap: {
    height: 205,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  sideCover: {
    position: 'absolute',
    width: 146,
    height: 146,
    borderRadius: RADIUS.xl,
    borderWidth: 3,
    overflow: 'hidden',
  },
  leftCover: {
    transform: [{ translateX: -66 }, { scale: 0.88 }, { rotate: '-8deg' }],
    zIndex: 1,
  },
  rightCover: {
    transform: [{ translateX: 66 }, { scale: 0.88 }, { rotate: '8deg' }],
    zIndex: 1,
  },
  centerCover: {
    width: 184,
    height: 184,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    zIndex: 10,
  },
  coverImg: {
    width: '100%',
    height: '100%',
  },
  copyBlock: {
    alignItems: 'center',
  },
  headline: {
    fontFamily: FONT_SANS,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: SPACING.sm,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: SPACING.md,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  featureText: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '600',
  },
  authCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md + 2,
    gap: 12,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: RADIUS.full,
    paddingVertical: 15,
  },
  googleBtnText: {
    fontFamily: FONT_SANS,
    fontSize: 15,
    fontWeight: '700',
  },
  errorText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  skipText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
  },
});
