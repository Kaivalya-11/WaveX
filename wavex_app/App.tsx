import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Home, Library, Mic2, Search, Settings } from 'lucide-react-native';
import { AuthProvider } from './src/context/AuthContext';
import { PlayerProvider, usePlayer } from './src/context/PlayerContext';
import { PlaylistProvider } from './src/context/PlaylistContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { Track } from './src/types/music';
import { FONT_MONO, RADIUS } from './src/theme/tokens';
import { HomeScreen } from './src/screens/HomeScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { LyricsScreen } from './src/screens/LyricsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { MiniPlayer } from './src/components/MiniPlayer';
import { NowPlayingModal } from './src/components/NowPlayingModal';
import { AddToPlaylistModal } from './src/components/AddToPlaylistModal';

type TabKey = 'home' | 'search' | 'library' | 'lyrics' | 'settings';

function WaveXShell() {
  const { currentTrack } = usePlayer();
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [searchSeed, setSearchSeed] = useState<string>('');
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [playlistTarget, setPlaylistTarget] = useState<Track | null>(null);

  const handleSearchArtist = (artist: string) => {
    setSearchSeed(artist);
    setActiveTab('search');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.osBackdrop }]} edges={['top', 'left', 'right']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Main Window Frame */}
      <View
        style={[
          styles.windowFrame,
          { backgroundColor: colors.bg, borderColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.windowChrome,
            { backgroundColor: colors.surface, borderBottomColor: colors.border },
          ]}
        >
          <View style={styles.windowDots}>
            <View style={[styles.macDot, { backgroundColor: colors.salmon, borderColor: colors.border }]} />
            <View style={[styles.macDot, { backgroundColor: '#FDE68A', borderColor: colors.border }]} />
            <View style={[styles.macDot, { backgroundColor: colors.accent, borderColor: colors.border }]} />
          </View>
          <Text style={[styles.windowTitle, { color: colors.text }]} numberOfLines={1}>
            {currentTrack ? `${currentTrack.artist} - ${currentTrack.title}` : 'WaveX Audio OS'}
          </Text>
          <View style={styles.chromeSpacer} />
        </View>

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

        <MiniPlayer onOpenFullPlayer={() => setPlayerModalOpen(true)} />
      </View>

      {/* Bottom Navigation */}
      <SafeAreaView
        edges={['bottom']}
        style={[styles.tabBarSafe, { backgroundColor: colors.navBg, borderTopColor: colors.border }]}
      >
        <View style={styles.tabBar}>
          <TabButton
            label="Home"
            active={activeTab === 'home'}
            onPress={() => setActiveTab('home')}
            icon={(color) => <Home size={19} color={color} />}
          />
          <TabButton
            label="Search"
            active={activeTab === 'search'}
            onPress={() => setActiveTab('search')}
            icon={(color) => <Search size={19} color={color} />}
          />
          <TabButton
            label="Library"
            active={activeTab === 'library'}
            onPress={() => setActiveTab('library')}
            icon={(color) => <Library size={19} color={color} />}
          />
          <TabButton
            label="Lyrics"
            active={activeTab === 'lyrics'}
            onPress={() => setActiveTab('lyrics')}
            icon={(color) => <Mic2 size={19} color={color} />}
          />
          <TabButton
            label="Settings"
            active={activeTab === 'settings'}
            onPress={() => setActiveTab('settings')}
            icon={(color) => <Settings size={19} color={color} />}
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
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  icon: (color: string) => React.ReactNode;
}) {
  const { colors } = useTheme();
  const color = active ? colors.textOnAccent : colors.navInactive;
  return (
    <TouchableOpacity
      style={[
        styles.tabItem,
        active && {
          backgroundColor: colors.accent,
          borderWidth: 1.5,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {icon(color)}
      <Text style={[styles.tabLabel, { color }, active && styles.tabLabelActive]}>{label}</Text>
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
    }, 1300);

    return () => clearTimeout(timer);
  }, [onDone, opacity, scale]);

  return (
    <Animated.View
      style={[
        styles.splashOverlay,
        { backgroundColor: colors.osBackdrop, opacity },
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
  windowFrame: {
    flex: 1,
    marginHorizontal: 8,
    marginTop: 6,
    marginBottom: 6,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 2,
  },
  windowChrome: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 2,
  },
  windowDots: {
    flexDirection: 'row',
    gap: 6,
  },
  macDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  windowTitle: {
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '700',
  },
  chromeSpacer: {
    width: 42,
  },
  body: {
    flex: 1,
  },
  tabBarSafe: {
    borderTopWidth: 2,
  },
  tabBar: {
    flexDirection: 'row',
    height: 60,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    gap: 2,
  },
  tabLabel: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    fontWeight: '700',
  },
  tabLabelActive: {
    fontWeight: '800',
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
