"use client";

import React, { useState } from 'react';
import {
  Play, Pause, Heart, Plus, Search, Clock, Music2
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { Track, Playlist } from '@/types/music';
import {
  FEATURED_TRACK,
  POPULAR_ARTISTS_LIST,
  CORE_TRACKS,
  getFallbackCover,
} from '@/lib/mediaAssets';

function formatTime(s: number): string {
  if (!s || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

const POPULAR_ARTISTS = POPULAR_ARTISTS_LIST;
const JUMP_BACK_IN_TRACKS: Track[] = CORE_TRACKS.slice(0, 6);

interface HomeViewProps {
  setActiveView: (view: string) => void;
  setActivePlaylist: (playlist: Playlist | null) => void;
}

export default function HomeView({ setActiveView, setActivePlaylist }: HomeViewProps) {
  const { currentTrack, isPlaying, playTrack, liked, toggleLike } = usePlayer();
  const { currentUser } = useAuth();
  const [subTab, setSubTab] = useState('Browse');
  const [searchQuery, setSearchQuery] = useState('');

  const featuredTrack = FEATURED_TRACK;

  const getGreeting = () => {
    const h = new Date().getHours();
    const name = currentUser ? `, ${currentUser.displayName?.split(' ')[0] || 'Kaivalya'}` : ', Kaivalya';
    if (h < 12) return `Good Morning${name}`;
    if (h < 17) return `Good Afternoon${name}`;
    if (h < 21) return `Good Evening${name}`;
    return `Good Night${name}`;
  };

  const handleSubTabClick = (tab: string) => {
    setSubTab(tab);
    if (tab === 'Top 2024 Charts' || tab === 'New Releases') {
      setActiveView('search');
    }
  };

  const isFeaturedLiked = liked.has(featuredTrack.id);
  const isFeaturedPlaying = currentTrack?.id === featuredTrack.id && isPlaying;

  return (
    <div
      style={{
        padding: '24px 32px 100px',
        maxWidth: 1100,
        margin: '0 auto',
        fontFamily: "'Space Mono', 'Courier New', monospace",
        color: '#1A1A1A',
        userSelect: 'none',
      }}
    >
      {/* ─── 1. SUB-NAVIGATION BAR (Pills with Neubrutalist Borders) ─── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 26,
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {['Browse', 'Top 2024 Charts', 'New Releases', 'New Feed', 'Shuffle Play'].map(tab => {
            const isActive = subTab === tab;
            return (
              <button
                key={tab}
                onClick={() => handleSubTabClick(tab)}
                style={{
                  background: isActive ? '#9FD0CB' : '#FAF7F0',
                  border: '2px solid #1A1A1A',
                  borderRadius: '8px',
                  boxShadow: isActive ? '2px 2px 0px #1A1A1A' : '1px 1px 0px #1A1A1A',
                  color: '#1A1A1A',
                  fontSize: 12.5,
                  fontWeight: isActive ? 700 : 600,
                  cursor: 'pointer',
                  padding: '6px 14px',
                  transition: 'transform 0.1s ease',
                  fontFamily: "'Space Mono', monospace",
                }}
                onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.96)')}
                onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Search Input Box */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#FAF7F0',
            border: '2px solid #1A1A1A',
            borderRadius: '10px',
            boxShadow: '2px 2px 0px #1A1A1A',
            padding: '8px 14px',
            width: 280,
          }}
        >
          <Search size={14} color="#1A1A1A" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                setActiveView('search');
              }
            }}
            placeholder="Search songs, artists, albums..."
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#1A1A1A',
              fontSize: 12,
              fontWeight: 600,
              width: '100%',
              fontFamily: "'Space Mono', monospace",
            }}
          />
        </div>
      </div>

      {/* ─── 2. GREETING HEADER (Matching Screenshot) ─── */}
      <div style={{ marginBottom: 26 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: '26px',
            fontWeight: 700,
            color: '#1A1A1A',
            letterSpacing: '-0.4px',
          }}
        >
          <span style={{ fontSize: '26px', lineHeight: 1 }}>☀️</span>
          <span>{getGreeting()}</span>
        </div>
        <p
          style={{
            color: '#666',
            fontSize: '12.5px',
            margin: '6px 0 0',
            fontWeight: 600,
            fontFamily: "'Space Mono', monospace",
          }}
        >
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* ─── 3. CURATED FEATURED TRACK HERO CARD ─── */}
      <div
        onClick={() => playTrack(featuredTrack, JUMP_BACK_IN_TRACKS)}
        style={{
          background: '#FAF7F0',
          border: '2.5px solid #1A1A1A',
          borderRadius: '16px',
          boxShadow: '5px 5px 0px #1A1A1A',
          padding: '24px',
          marginBottom: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          gap: 24,
          flexWrap: 'wrap',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '6px 6px 0px #1A1A1A';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '5px 5px 0px #1A1A1A';
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, minWidth: 280 }}>
          {/* Cover Art with 2px black border */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={featuredTrack.cover}
            alt={featuredTrack.title}
            onError={e => {
              (e.currentTarget as HTMLImageElement).src = getFallbackCover(featuredTrack.id);
            }}
            style={{
              width: 136,
              height: 136,
              borderRadius: 12,
              objectFit: 'cover',
              border: '2px solid #1A1A1A',
              boxShadow: '3px 3px 0px #1A1A1A',
              flexShrink: 0,
            }}
          />

          <div>
            {/* Golden Curated Badge */}
            <span
              style={{
                display: 'inline-block',
                background: '#FFE28A',
                border: '1.5px solid #1A1A1A',
                color: '#1A1A1A',
                fontSize: 10.5,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 9999,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                marginBottom: 10,
                boxShadow: '1px 1px 0px #1A1A1A',
              }}
            >
              ✦ CURATED FEATURED TRACK
            </span>

            {/* Title */}
            <h2
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: '#1A1A1A',
                margin: '0 0 6px',
                letterSpacing: -0.5,
              }}
            >
              {featuredTrack.title}
            </h2>

            {/* Artist Subtitle */}
            <div style={{ fontSize: 13, color: '#555', fontWeight: 600, marginBottom: 12 }}>
              {featuredTrack.artist}
            </div>

            {/* Stats Meta Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11.5, color: '#555', fontWeight: 600, flexWrap: 'wrap' }}>
              <span style={{ color: '#D62828', fontWeight: 700 }}>♥ 83,012 Likes</span>
              <span>•</span>
              <span
                style={{
                  background: '#9FD0CB',
                  border: '1px solid #1A1A1A',
                  color: '#1A1A1A',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontWeight: 700,
                  fontSize: 10.5,
                }}
              >
                Malayalam Trending #1
              </span>
              <span>•</span>
              <span>3:33 min</span>
            </div>
          </div>
        </div>

        {/* Action Controls: Circular Heart & Glowing Retro Play Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
          {/* Heart Button */}
          <button
            onClick={e => {
              e.stopPropagation();
              toggleLike(featuredTrack);
            }}
            title={isFeaturedLiked ? 'Remove from Liked' : 'Save to Liked'}
            style={{
              width: 46,
              height: 46,
              borderRadius: '50%',
              background: '#FAF7F0',
              border: '2px solid #1A1A1A',
              boxShadow: '2px 2px 0px #1A1A1A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform 0.1s ease',
            }}
            onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
            onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <Heart
              size={18}
              color={isFeaturedLiked ? '#D62828' : '#1A1A1A'}
              fill={isFeaturedLiked ? '#D62828' : 'none'}
            />
          </button>

          {/* Large Retro Play/Pause Button */}
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              background: '#9FD0CB',
              border: '2.5px solid #1A1A1A',
              boxShadow: '3px 3px 0px #1A1A1A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              cursor: 'pointer',
              transition: 'transform 0.1s ease',
            }}
            onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
            onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            {isFeaturedPlaying ? (
              <Pause size={24} color="#1A1A1A" />
            ) : (
              <Play size={24} color="#1A1A1A" style={{ marginLeft: 3 }} />
            )}
          </div>
        </div>
      </div>

      {/* ─── 4. POPULAR ARTISTS (6 Circular Avatars with Status Tags) ─── */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1A1A1A', margin: 0 }}>
            Popular Artists
          </h2>
          <button
            onClick={() => setActiveView('search')}
            style={{
              background: '#FAF7F0',
              border: '1.5px solid #1A1A1A',
              borderRadius: '6px',
              padding: '3px 10px',
              boxShadow: '2px 2px 0px #1A1A1A',
              fontSize: 11.5,
              fontWeight: 700,
              color: '#1A1A1A',
              cursor: 'pointer',
            }}
          >
            See all
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 16 }}>
          {POPULAR_ARTISTS.map(artist => (
            <div
              key={artist.name}
              onClick={() => setActiveView('search')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'transform 0.15s ease',
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={artist.img}
                alt={artist.name}
                style={{
                  width: 86,
                  height: 86,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2.5px solid #1A1A1A',
                  boxShadow: '2px 2px 0px #1A1A1A',
                  marginBottom: 10,
                }}
              />
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1A1A' }}>{artist.name}</div>
              <div
                style={{
                  fontSize: 10.5,
                  color: '#555',
                  marginTop: 4,
                  fontWeight: 600,
                  background: artist.sub === 'Trending Now' ? '#9FD0CB' : '#FAF7F0',
                  border: '1px solid #1A1A1A',
                  padding: '1px 8px',
                  borderRadius: '6px',
                }}
              >
                {artist.sub}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── 5. JUMP BACK IN & YOUR PLAYLISTS GRID ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 28, alignItems: 'start' }}>
        {/* Left Column: Jump Back In */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', color: '#1A1A1A' }}>
              <Clock size={15} color="#1A1A1A" />
              <span>Jump Back In</span>
            </div>
            <span
              onClick={() => setActiveView('search')}
              style={{ fontSize: 11, fontWeight: 700, color: '#1A1A1A', textDecoration: 'underline', cursor: 'pointer' }}
            >
              See history
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {JUMP_BACK_IN_TRACKS.map(track => {
              const active = currentTrack?.id === track.id;
              const isLiked = liked.has(track.id);

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, JUMP_BACK_IN_TRACKS)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: active ? '#9FD0CB' : '#FAF7F0',
                    border: '2px solid #1A1A1A',
                    boxShadow: '2px 2px 0px #1A1A1A',
                    cursor: 'pointer',
                    transition: 'transform 0.1s ease',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-1px)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={track.cover}
                    alt={track.title}
                    onError={e => {
                      (e.currentTarget as HTMLImageElement).src = getFallbackCover(track.id);
                    }}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 6,
                      objectFit: 'cover',
                      border: '1.5px solid #1A1A1A',
                    }}
                  />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: '#1A1A1A',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {track.title}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#555',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {track.artist}
                    </div>
                  </div>

                  <span style={{ fontSize: 11, color: '#555', fontWeight: 600 }}>
                    {formatTime(track.duration)}
                  </span>

                  <button
                    onClick={e => {
                      e.stopPropagation();
                      toggleLike(track);
                    }}
                    title={isLiked ? 'Unlike' : 'Like'}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Heart
                      size={16}
                      color={isLiked ? '#D62828' : '#1A1A1A'}
                      fill={isLiked ? '#D62828' : 'none'}
                    />
                  </button>

                  <button
                    onClick={e => {
                      e.stopPropagation();
                      playTrack(track, JUMP_BACK_IN_TRACKS);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#1A1A1A',
                      cursor: 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Your Playlists */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', color: '#1A1A1A' }}>
              Your Playlists
            </div>
            <span
              onClick={() => setActiveView('playlist')}
              style={{ fontSize: 11, fontWeight: 700, color: '#1A1A1A', textDecoration: 'underline', cursor: 'pointer' }}
            >
              View All
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div
              onClick={() => {
                setActivePlaylist({ id: 'trending', name: 'Trending Now', tracks: [] });
                setActiveView('playlist');
              }}
              style={{
                background: '#FAF7F0',
                border: '2px solid #1A1A1A',
                borderRadius: 12,
                boxShadow: '3px 3px 0px #1A1A1A',
                padding: '14px',
                cursor: 'pointer',
                transition: 'transform 0.1s ease',
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1/1',
                  borderRadius: 10,
                  background: '#9FD0CB',
                  border: '1.5px solid #1A1A1A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10,
                }}
              >
                <Music2 size={30} color="#1A1A1A" />
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1A1A1A' }}>Trending...</div>
              <div style={{ fontSize: 10.5, color: '#555', marginTop: 2, fontWeight: 600 }}>3 tracks • Malayalam</div>
            </div>

            <div
              onClick={() => {
                setActivePlaylist({ id: 'top-malayalam', name: 'Top Hits Malayalam', tracks: [] });
                setActiveView('playlist');
              }}
              style={{
                background: '#FAF7F0',
                border: '2px solid #1A1A1A',
                borderRadius: 12,
                boxShadow: '3px 3px 0px #1A1A1A',
                padding: '14px',
                cursor: 'pointer',
                transition: 'transform 0.1s ease',
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1/1',
                  borderRadius: 10,
                  background: '#F4A594',
                  border: '1.5px solid #1A1A1A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10,
                }}
              >
                <Play size={26} fill="#1A1A1A" color="#1A1A1A" />
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1A1A1A' }}>Top Hits...</div>
              <div style={{ fontSize: 10.5, color: '#555', marginTop: 2, fontWeight: 600 }}>18 tracks • Mixed</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
