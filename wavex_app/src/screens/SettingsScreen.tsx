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
  Download,
  Headphones,
  LogIn,
  LogOut,
  Moon,
  ShieldCheck,
  Sliders,
  Sun,
  Trash2,
} from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_MONO, getCardStyle, RADIUS, SPACING } from '../theme/tokens';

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

export function SettingsScreen() {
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
    >
      <Text style={[styles.heading, { color: colors.text }]}>Account & Settings</Text>

      {/* Google Authentication Card */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        {isAuthenticated ? (
          <View>
            <View style={styles.profileRow}>
              <Image
                source={{ uri: user.avatar }}
                style={[styles.avatar, { borderColor: colors.border }]}
              />
              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: colors.text }]} numberOfLines={1}>
                  {user.name}
                </Text>
                <Text style={[styles.profileEmail, { color: colors.textMuted }]} numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.actionBtn,
                { backgroundColor: colors.salmon, borderColor: colors.border },
              ]}
              onPress={signOut}
            >
              <LogOut size={16} color={colors.textOnAccent} />
              <Text style={[styles.actionBtnText, { color: colors.textOnAccent }]}>
                Sign Out
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <View style={styles.cardHeader}>
              <ShieldCheck size={18} color={colors.text} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Sign in with Google
              </Text>
            </View>
            <Text style={[styles.helper, { color: colors.textMuted }]}>
              Sync your liked songs, playlists, and listening history across Web and WaveX Mobile.
            </Text>

            <TouchableOpacity
              style={[
                styles.actionBtn,
                { backgroundColor: colors.accent, borderColor: colors.border },
              ]}
              onPress={signInWithGoogle}
              disabled={authLoading}
            >
              {authLoading ? (
                <ActivityIndicator size="small" color={colors.textOnAccent} />
              ) : (
                <>
                  <LogIn size={16} color={colors.textOnAccent} />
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
              {
                color: colors.textOnAccent,
                backgroundColor: colors.salmon,
                borderColor: colors.border,
              },
            ]}
          >
            {authError}
          </Text>
        )}
      </View>

      {/* Audio & Streaming Quality */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        <View style={styles.cardHeader}>
          <Headphones size={17} color={colors.text} />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Audio & Streaming Quality</Text>
        </View>

        <Text style={[styles.subLabel, { color: colors.text }]}>Wi-Fi Streaming</Text>
        <View style={styles.optionRow}>
          {QUALITY_OPTIONS.map((opt) => {
            const active = (preferences.audioQuality || 320) === opt.value;
            return (
              <TouchableOpacity
                key={`wifi-${opt.value}`}
                style={[
                  styles.optionPill,
                  {
                    backgroundColor: active ? colors.accent : colors.bg,
                    borderColor: colors.border,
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

        <Text style={[styles.subLabel, { color: colors.text, marginTop: 12 }]}>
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
                    backgroundColor: active ? colors.accent : colors.bg,
                    borderColor: colors.border,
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

      {/* Offline & Downloads */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        <View style={styles.cardHeader}>
          <Download size={17} color={colors.text} />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Downloads</Text>
        </View>

        <Text style={[styles.subLabel, { color: colors.text }]}>Download Quality</Text>
        <View style={styles.optionRow}>
          {QUALITY_OPTIONS.slice(1).map((opt) => {
            const active = (preferences.downloadQuality || 320) === opt.value;
            return (
              <TouchableOpacity
                key={`dl-${opt.value}`}
                style={[
                  styles.optionPill,
                  {
                    backgroundColor: active ? colors.accent : colors.bg,
                    borderColor: colors.border,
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

      {/* Playback Controls */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface }]}>
        <View style={styles.cardHeader}>
          <Sliders size={17} color={colors.text} />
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
          {isDark ? <Moon size={17} color={colors.text} /> : <Sun size={17} color={colors.text} />}
          <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance & Storage</Text>
        </View>

        <SettingToggleRow
          label="Dark Theme"
          sub={isDark ? 'Stitch Dark UI active' : 'Retro OS Light UI active'}
          value={isDark}
          onValueChange={toggleTheme}
        />

        <TouchableOpacity
          style={[
            styles.clearBtn,
            { backgroundColor: colors.bg, borderColor: colors.border },
          ]}
          onPress={handleClearCache}
        >
          <Trash2 size={15} color={colors.danger} />
          <Text style={[styles.clearBtnText, { color: colors.text }]}>
            Clear Cache
          </Text>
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
        trackColor={{ false: colors.bg, true: colors.accent }}
        thumbColor={colors.text}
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
    paddingBottom: SPACING.xl,
  },
  flex1: {
    flex: 1,
    paddingRight: 10,
  },
  heading: {
    fontFamily: FONT_MONO,
    fontSize: 20,
    fontWeight: '900',
    marginBottom: SPACING.md,
  },
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: FONT_MONO,
    fontSize: 15,
    fontWeight: '800',
  },
  helper: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginBottom: 12,
    lineHeight: 16,
  },
  subLabel: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 6,
  },
  optionPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
  },
  optionLabel: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '800',
  },
  optionSub: {
    fontFamily: FONT_MONO,
    fontSize: 9,
    marginTop: 1,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.full,
    borderWidth: 2,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontFamily: FONT_MONO,
    fontSize: 15,
    fontWeight: '900',
  },
  profileEmail: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    borderWidth: 2,
  },
  actionBtnText: {
    fontFamily: FONT_MONO,
    fontWeight: '900',
    fontSize: 13,
  },
  errorText: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '700',
    padding: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
    marginTop: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 10,
    borderTopWidth: 1,
  },
  switchLabel: {
    fontFamily: FONT_MONO,
    fontSize: 13,
    fontWeight: '700',
  },
  switchSub: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
  },
  clearBtnText: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    fontWeight: '800',
  },
  noticeText: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  versionText: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 12,
  },
});
