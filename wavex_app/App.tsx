import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Home, Library, Mic2, Search, Settings } from 'lucide-react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { PlayerProvider, usePlayer } from './src/context/PlayerContext';
import { PlaylistProvider } from './src/context/PlaylistContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { Track } from './src/types/music';
import { getCardStyle, RADIUS, SPACING } from './src/theme/tokens';
import { HomeScreen } from './src/screens/HomeScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { LyricsScreen } from './src/screens/LyricsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { MiniPlayer } from './src/components/MiniPlayer';
import { NowPlayingModal } from './src/components/NowPlayingModal';
import { AddToPlaylistModal } from './src/components/AddToPlaylistModal';

type TabKey = 'home' | 'search' | 'library' | 'lyrics' | 'settings';

function getBlurViewComponent(): React.ComponentType<{
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  experimentalBlurMethod?: 'none' | 'dimezisBlurView';
  style?: object;
}> | null {
  if (Platform.OS !== 'web' && !UIManager.getViewManagerConfig('ExpoBlurView')) {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-blur').BlurView;
  } catch {
    return null;
  }
}

function WaveXShell() {
  const { isAuthenticated, authReady } = useAuth();
  const { currentTrack } = usePlayer();
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [searchSeed, setSearchSeed] = useState<string>('');
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [playlistTarget, setPlaylistTarget] = useState<Track | null>(null);
  const [skippedAuth, setSkippedAuth] = useState(false);

  if (authReady && !isAuthenticated && !skippedAuth) {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <LoginScreen onSkip={() => setSkippedAuth(true)} />
      </>
    );
  }

  const handleSearchArtist = (artist: string) => {
    setSearchSeed(artist);
    setActiveTab('search');
  };

  const dockCardStyle = getCardStyle(colors);
  const NativeBlurView = getBlurViewComponent();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.body}>
        {activeTab === 'home' && (
          <HomeScreen
            onAddToPlaylist={(t) => setPlaylistTarget(t)}
            onSearchArtist={handleSearchArtist}
          />
        )}
        {activeTab === 'search' && (
          <SearchScreen
            initialQuery={searchSeed}
            onAddToPlaylist={(t) => setPlaylistTarget(t)}
          />
        )}
        {activeTab === 'library' && (
          <LibraryScreen onAddToPlaylist={(t) => setPlaylistTarget(t)} />
        )}
        {activeTab === 'lyrics' && <LyricsScreen />}
        {activeTab === 'settings' && <SettingsScreen />}
      </View>

      {/* Floating Liquid Glass MiniPlayer & Dock */}
      <SafeAreaView edges={['bottom']} style={styles.floatingFooter} pointerEvents="box-none">
        <MiniPlayer onOpenFullPlayer={() => setPlayerModalOpen(true)} />

        <View
          style={[
            styles.dock,
            dockCardStyle,
            {
              backgroundColor: NativeBlurView
                ? isDark
                  ? 'rgba(20, 20, 24, 0.55)'
                  : 'rgba(255, 255, 255, 0.55)'
                : isDark
                  ? 'rgba(20, 20, 24, 0.94)'
                  : 'rgba(246, 247, 251, 0.94)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.95)',
            },
          ]}
        >
          {NativeBlurView && (
            <NativeBlurView
              intensity={85}
              tint={isDark ? 'dark' : 'light'}
              experimentalBlurMethod="dimezisBlurView"
              style={styles.dockBlur}
            />
          )}
          {/* Specular liquid-glass inner sheen */}
          <View
            pointerEvents="none"
            style={[
              styles.dockSheen,
              {
                borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.08)',
              },
            ]}
          />
          <TabButton
            active={activeTab === 'home'}
            onPress={() => setActiveTab('home')}
            icon={(color) => <Home size={20} color={color} />}
          />
          <TabButton
            active={activeTab === 'search'}
            onPress={() => setActiveTab('search')}
            icon={(color) => <Search size={20} color={color} />}
          />
          <TabButton
            active={activeTab === 'library'}
            onPress={() => setActiveTab('library')}
            icon={(color) => <Library size={20} color={color} />}
          />
          <TabButton
            active={activeTab === 'lyrics'}
            onPress={() => setActiveTab('lyrics')}
            icon={(color) => <Mic2 size={20} color={color} />}
          />
          <TabButton
            active={activeTab === 'settings'}
            onPress={() => setActiveTab('settings')}
            icon={(color) => <Settings size={20} color={color} />}
          />
        </View>
      </SafeAreaView>

      <NowPlayingModal
        visible={playerModalOpen}
        onClose={() => setPlayerModalOpen(false)}
        onAddToPlaylist={() => {
          if (currentTrack) {
            setPlayerModalOpen(false);
            setPlaylistTarget(currentTrack);
          }
        }}
        onOpenLyrics={() => setActiveTab('lyrics')}
      />

      <AddToPlaylistModal
        track={playlistTarget}
        visible={playlistTarget !== null}
        onClose={() => setPlaylistTarget(null)}
      />
    </SafeAreaView>
  );
}

function TabButton({
  active,
  onPress,
  icon,
}: {
  active: boolean;
  onPress: () => void;
  icon: (color: string) => React.ReactNode;
}) {
  const { colors, isDark } = useTheme();
  const scale = useRef(new Animated.Value(active ? 1.06 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: active ? 1.06 : 1,
      friction: 6,
      tension: 110,
      useNativeDriver: true,
    }).start();
  }, [active, scale]);

  const color = active ? colors.textOnAccent : colors.text;
  return (
    <TouchableOpacity style={styles.tabItem} onPress={onPress} activeOpacity={0.8}>
      <Animated.View
        style={[
          styles.tabIconCircle,
          {
            transform: [{ scale }],
            backgroundColor: active
              ? colors.accent
              : isDark
                ? 'rgba(255, 255, 255, 0.12)'
                : 'rgba(255, 255, 255, 0.72)',
            borderColor: active
              ? colors.accent
              : isDark
                ? 'rgba(255, 255, 255, 0.18)'
                : 'rgba(15, 23, 42, 0.08)',
          },
        ]}
      >
        {icon(color)}
      </Animated.View>
    </TouchableOpacity>
  );
}

function StartupSplash({ onDone }: { onDone: () => void }) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.timing(scale, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }).start(() => onDone());
    }, 1200);

    return () => clearTimeout(timer);
  }, [onDone, opacity, scale]);

  return (
    <Animated.View
      style={[
        styles.splashOverlay,
        { backgroundColor: colors.bg, opacity },
      ]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Image
          source={require('./assets/wavex-logo.png')}
          style={styles.splashLogo}
          resizeMode="contain"
        />
      </Animated.View>
    </Animated.View>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <PlayerProvider>
            <PlaylistProvider>
              <WaveXShell />
              {showSplash && <StartupSplash onDone={() => setShowSplash(false)} />}
            </PlaylistProvider>
          </PlayerProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  floatingFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm + 2,
    gap: 8,
  },
  dock: {
    flexDirection: 'row',
    height: 62,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  dockBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dockSheen: {
    position: 'absolute',
    top: 1,
    left: 1,
    right: 1,
    bottom: 1,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconCircle: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  splashLogo: {
    width: 180,
    height: 180,
  },
});
