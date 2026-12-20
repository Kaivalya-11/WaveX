import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DownloadSimple,
  Headphones,
  Moon,
  ShieldCheck,
  SignIn,
  SignOut,
  SlidersHorizontal,
  Sun,
  Trash,
  X,
} from 'phosphor-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_SANS, FONT_SERIF, getCardStyle, RADIUS, SPACING } from '../theme/tokens';

const QUALITY_OPTIONS = [
  { label: 'Low', sub: '96k', value: 96 },
  { label: 'Normal', sub: '160k', value: 160 },
  { label: 'High', sub: '320k', value: 320 },
  { label: 'Hi-Fi', sub: 'Lossless', value: 1411 },
] as const;

const CELLULAR_OPTIONS = [
  { label: 'Saver', sub: '96k', value: 96 },
  { label: 'Normal', sub: '160k', value: 160 },
  { label: 'High', sub: '320k', value: 320 },
] as const;

export function SettingsScreen({ onClose }: { onClose?: () => void } = {}) {
  const {
    user,
    isAuthenticated,
    authLoading,
    authError,
    preferences,
    signInWithGoogle,
    signOut,
    updatePreferences,
  } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const cardStyle = getCardStyle(colors);

  const handleClearCache = async () => {
    try {
      await AsyncStorage.multiRemove(['wavex_mobile_history']);
      setCacheNotice('Playback & search cache cleared.');
      setTimeout(() => setCacheNotice(null), 2500);
    } catch {
      setCacheNotice('Could not clear cache.');
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>PREFERENCES</Text>
          <Text style={[styles.heading, { color: colors.text }]}>Account & Settings</Text>
        </View>
        {onClose && (
          <TouchableOpacity
            onPress={onClose}
            hitSlop={10}
            style={{
              width: 38,
              height: 38,
              borderRadius: RADIUS.full,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityLabel="Close settings"
          >
            <X size={18} color={colors.text} weight="bold" />
          </TouchableOpacity>
        )}
      </View>

      {/* Profile / Google Auth Card (3D Box Avatar inspired by Dark mode DESIGN.md) */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        {isAuthenticated ? (
          <View style={styles.profileCenter}>
            <View style={styles.boxAvatarWrap}>
              <View style={[styles.boxAvatarDepth, { backgroundColor: colors.badgeIndigo }]} />
              <View
                style={[
                  styles.boxAvatarFace,
                  { borderColor: colors.badgeIndigo, backgroundColor: colors.surfaceCard },
                ]}
              >
                <Image source={{ uri: user.avatar }} style={styles.boxAvatarImg} />
              </View>
            </View>

            <Text style={[styles.profileHandle, { color: colors.text }]}>{user.name}</Text>
            <Text style={[styles.profileEmail, { color: colors.textMuted }]}>{user.email}</Text>

            <TouchableOpacity
              style={[
                styles.actionBtn,
                { backgroundColor: colors.surfaceCard, borderColor: colors.border },
              ]}
              onPress={signOut}
            >
              <SignOut size={16} color={colors.danger} weight="bold" />
              <Text style={[styles.actionBtnText, { color: colors.danger }]}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <View style={styles.cardHeader}>
              <ShieldCheck size={18} color={colors.accent} weight="duotone" />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Sign in with Google</Text>
            </View>
            <Text style={[styles.helper, { color: colors.textMuted }]}>
              Sync your liked songs, playlists, and listening history across Web and WaveX Mobile.
            </Text>

            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.accent, borderColor: colors.accent }]}
              onPress={signInWithGoogle}
              disabled={authLoading}
            >
              {authLoading ? (
                <ActivityIndicator size="small" color={colors.textOnAccent} />
              ) : (
                <>
                  <SignIn size={16} color={colors.textOnAccent} weight="bold" />
                  <Text style={[styles.actionBtnText, { color: colors.textOnAccent }]}>
                    Continue with Google
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {authError && (
          <Text
            style={[
              styles.errorText,
              { color: colors.danger, backgroundColor: colors.surfaceCard, borderColor: colors.danger },
            ]}
          >
            {authError}
          </Text>
        )}
      </View>

      {/* Audio & Streaming Quality */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        <View style={styles.cardHeader}>
          <Headphones size={17} color={colors.text} weight="duotone" />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Audio & Streaming Quality</Text>
        </View>

        <Text style={[styles.subLabel, { color: colors.textMuted }]}>Wi-Fi Streaming</Text>
        <View style={styles.optionRow}>
          {QUALITY_OPTIONS.map((opt) => {
            const active = (preferences.audioQuality || 320) === opt.value;
            return (
              <TouchableOpacity
                key={`wifi-${opt.value}`}
                style={[
                  styles.optionPill,
                  {
                    backgroundColor: active ? colors.accent : colors.surfaceCard,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
                onPress={() => updatePreferences({ audioQuality: opt.value })}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    { color: active ? colors.textOnAccent : colors.text },
                  ]}
                >
                  {opt.label}
                </Text>
                <Text
                  style={[
                    styles.optionSub,
                    { color: active ? colors.textOnAccent : colors.textMuted },
                  ]}
                >
                  {opt.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.subLabel, { color: colors.textMuted, marginTop: 14 }]}>
          Cellular Streaming
        </Text>
        <View style={styles.optionRow}>
          {CELLULAR_OPTIONS.map((opt) => {
            const active = (preferences.cellularQuality || 160) === opt.value;
            return (
              <TouchableOpacity
                key={`cell-${opt.value}`}
                style={[
                  styles.optionPill,
                  {
                    backgroundColor: active ? colors.accent : colors.surfaceCard,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
                onPress={() => updatePreferences({ cellularQuality: opt.value })}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    { color: active ? colors.textOnAccent : colors.text },
                  ]}
                >
                  {opt.label}
                </Text>
                <Text
                  style={[
                    styles.optionSub,
                    { color: active ? colors.textOnAccent : colors.textMuted },
                  ]}
                >
                  {opt.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Downloads */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        <View style={styles.cardHeader}>
          <DownloadSimple size={17} color={colors.text} weight="bold" />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Downloads</Text>
        </View>

        <Text style={[styles.subLabel, { color: colors.textMuted }]}>Download Quality</Text>
        <View style={styles.optionRow}>
          {QUALITY_OPTIONS.slice(1).map((opt) => {
            const active = (preferences.downloadQuality || 320) === opt.value;
            return (
              <TouchableOpacity
                key={`dl-${opt.value}`}
                style={[
                  styles.optionPill,
                  {
                    backgroundColor: active ? colors.accent : colors.surfaceCard,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
                onPress={() => updatePreferences({ downloadQuality: opt.value })}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    { color: active ? colors.textOnAccent : colors.text },
                  ]}
                >
                  {opt.label}
                </Text>
                <Text
                  style={[
                    styles.optionSub,
                    { color: active ? colors.textOnAccent : colors.textMuted },
                  ]}
                >
                  {opt.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <SettingToggleRow
          label="Download over Wi-Fi Only"
          sub="Prevent mobile data usage when saving tracks"
          value={preferences.wifiOnlyDownloads ?? true}
          onValueChange={(val) => updatePreferences({ wifiOnlyDownloads: val })}
        />
      </View>

      {/* Playback */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        <View style={styles.cardHeader}>
          <SlidersHorizontal size={17} color={colors.text} weight="bold" />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Playback</Text>
        </View>

        <SettingToggleRow
          label="Gapless Playback"
          sub="Seamless transitions between tracks"
          value={preferences.gaplessPlayback ?? true}
          onValueChange={(val) => updatePreferences({ gaplessPlayback: val })}
        />
        <SettingToggleRow
          label="Normalize Volume"
          sub="Keep consistent loudness across all songs"
          value={preferences.normalizeVolume ?? true}
          onValueChange={(val) => updatePreferences({ normalizeVolume: val })}
        />
        <SettingToggleRow
          label="Autoplay Similar Songs"
          sub="Keep music playing when your queue ends"
          value={preferences.autoplay ?? true}
          onValueChange={(val) => updatePreferences({ autoplay: val })}
        />
        <SettingToggleRow
          label="Background Playback"
          sub="Continue audio when app is minimized"
          value={preferences.backgroundPlayback ?? true}
          onValueChange={(val) => updatePreferences({ backgroundPlayback: val })}
        />
        <SettingToggleRow
          label="Allow Explicit Content"
          sub="Play tracks marked as explicit"
          value={preferences.explicitContent}
          onValueChange={(val) => updatePreferences({ explicitContent: val })}
        />
      </View>

      {/* Appearance & Storage */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        <View style={styles.cardHeader}>
          {isDark ? <Moon size={17} color={colors.text} weight="duotone" /> : <Sun size={17} color={colors.text} weight="duotone" />}
          <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance & Storage</Text>
        </View>

        <SettingToggleRow
          label="Dark Mode"
          sub={isDark ? 'Atmospheric Dark UI active' : 'Velora Light UI active'}
          value={isDark}
          onValueChange={toggleTheme}
        />

        <TouchableOpacity
          style={[
            styles.clearBtn,
            { backgroundColor: colors.surfaceCard, borderColor: colors.border },
          ]}
          onPress={handleClearCache}
        >
          <Trash size={15} color={colors.danger} weight="bold" />
          <Text style={[styles.clearBtnText, { color: colors.text }]}>Clear Cache</Text>
        </TouchableOpacity>

        {cacheNotice && (
          <Text style={[styles.noticeText, { color: colors.success }]}>{cacheNotice}</Text>
        )}

        <Text style={[styles.versionText, { color: colors.textMuted }]}>
          WaveX Mobile • v1.0.0
        </Text>
      </View>
    </ScrollView>
  );
}

function SettingToggleRow({
  label,
  sub,
  value,
  onValueChange,
}: {
  label: string;
  sub: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
      <View style={styles.flex1}>
        <Text style={[styles.switchLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.switchSub, { color: colors.textMuted }]}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.surfaceCard, true: colors.accent }}
        thumbColor={colors.textOnAccent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: 165,
  },
  flex1: {
    flex: 1,
    paddingRight: 10,
  },
  eyebrow: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  heading: {
    fontFamily: FONT_SANS,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: SPACING.md,
  },
  card: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md + 2,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: FONT_SANS,
    fontSize: 16,
    fontWeight: '700',
  },
  helper: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    marginBottom: 14,
    lineHeight: 18,
  },
  subLabel: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  optionLabel: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '700',
  },
  optionSub: {
    fontFamily: FONT_SANS,
    fontSize: 10,
    marginTop: 1,
  },
  profileCenter: {
    alignItems: 'center',
  },
  boxAvatarWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  boxAvatarDepth: {
    position: 'absolute',
    top: 7,
    left: 0,
    width: 82,
    height: 82,
    borderRadius: RADIUS.lg,
    opacity: 0.75,
  },
  boxAvatarFace: {
    width: 82,
    height: 82,
    borderRadius: RADIUS.lg,
    borderWidth: 4,
    overflow: 'hidden',
  },
  boxAvatarImg: {
    width: '100%',
    height: '100%',
  },
  profileHandle: {
    fontFamily: FONT_SERIF,
    fontSize: 22,
    fontWeight: '600',
  },
  profileEmail: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    marginTop: 2,
    marginBottom: 14,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADIUS.full,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderWidth: 1,
    alignSelf: 'stretch',
  },
  actionBtnText: {
    fontFamily: FONT_SANS,
    fontWeight: '700',
    fontSize: 14,
  },
  errorText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    padding: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    marginTop: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
  },
  switchLabel: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '600',
  },
  switchSub: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  clearBtnText: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    fontWeight: '600',
  },
  noticeText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  versionText: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 12,
  },
});
