import React from 'react'
import {
  ChevronDown,
  ChevronUp,
  Disc3,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Language } from '../types'
import { DEFAULT_TRACK, studioMusic } from '../utils/music'
import {
  deleteCustomSong,
  loadSavedCustomSongs,
  saveCustomSong,
} from '../utils/musicStorage'

interface StudioMusicPillProps {
  lang: Language
}

interface PlaylistItem {
  id: string
  title: string
  artist: string
  url: string
  isBuiltIn?: boolean
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

function EqBars() {
  return (
    <span className="inline-flex h-3 items-end gap-[2px]">
      <span className="animate-eq-1 h-full w-[2.5px] origin-bottom rounded-full bg-[#ff5a5f]" />
      <span className="animate-eq-2 h-full w-[2.5px] origin-bottom rounded-full bg-[#ff5a5f]" />
      <span className="animate-eq-3 h-full w-[2.5px] origin-bottom rounded-full bg-[#ff5a5f]" />
    </span>
  )
}

export function StudioMusicPill({ lang }: StudioMusicPillProps) {
  const fileRef = React.useRef<HTMLInputElement | null>(null)
  const [expanded, setExpanded] = React.useState(false)
  const [playing, setPlaying] = React.useState(false)
  const [customSongs, setCustomSongs] = React.useState<PlaylistItem[]>([])
  const [activeId, setActiveId] = React.useState<string>(DEFAULT_TRACK.id)
  const [volume, setVolume] = React.useState(0.5)
  const [muted, setMuted] = React.useState(false)
  const [progress, setProgress] = React.useState({ currentTime: 0, duration: 0 })

  const playingRef = React.useRef(false)
  const wasPlayingBeforeHiddenRef = React.useRef(false)

  React.useEffect(() => {
    playingRef.current = playing
  }, [playing])

  const playlist: PlaylistItem[] = React.useMemo(
    () => [
      {
        id: DEFAULT_TRACK.id,
        title: DEFAULT_TRACK.title,
        artist: DEFAULT_TRACK.artist,
        url: DEFAULT_TRACK.src,
        isBuiltIn: true,
      },
      ...customSongs,
    ],
    [customSongs],
  )

  const activeTrack = playlist.find((item) => item.id === activeId) ?? playlist[0]

  // Load persisted custom MP3 songs from IndexedDB on mount
  React.useEffect(() => {
    let mounted = true
    const createdUrls: string[] = []
    loadSavedCustomSongs().then((songs) => {
      if (!mounted) return
      const loaded: PlaylistItem[] = songs.map((s) => {
        const url = URL.createObjectURL(s.blob)
        createdUrls.push(url)
        return {
          id: s.id,
          title: s.name,
          artist: lang === 'id' ? 'Lagu Saya' : 'My Song',
          url,
        }
      })
      setCustomSongs(loaded)
    })
    return () => {
      mounted = false
      createdUrls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [lang])

  // Poll audio progress for smooth live scrubber
  React.useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setProgress(studioMusic.getProgress())
    }, 300)
    return () => window.clearInterval(id)
  }, [playing])

  // Auto-pause when leaving tab/app, and auto-resume right where it left off when returning
  React.useEffect(() => {
    const handleFullStop = () => {
      wasPlayingBeforeHiddenRef.current = false
      studioMusic.pause()
      setPlaying(false)
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (playingRef.current) {
          wasPlayingBeforeHiddenRef.current = true
          studioMusic.pause()
          setPlaying(false)
        } else {
          wasPlayingBeforeHiddenRef.current = false
        }
      } else if (wasPlayingBeforeHiddenRef.current) {
        wasPlayingBeforeHiddenRef.current = false
        studioMusic.play()
        setPlaying(true)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', handleFullStop)
    window.addEventListener('beforeunload', handleFullStop)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', handleFullStop)
      window.removeEventListener('beforeunload', handleFullStop)
      studioMusic.pause()
    }
  }, [])

  const applyVolume = (v: number, isMuted: boolean) => {
    studioMusic.setVolume(isMuted ? 0 : v)
  }

  const selectTrack = (track: PlaylistItem, autoPlay = true) => {
    setActiveId(track.id)
    studioMusic.setSource(track.url)
    applyVolume(volume, muted)
    setProgress({ currentTime: 0, duration: 0 })
    if (autoPlay) {
      studioMusic.play()
      setPlaying(true)
    }
  }

  const togglePlay = () => {
    if (playing) {
      studioMusic.pause()
      setPlaying(false)
    } else {
      studioMusic.setSource(activeTrack.url)
      applyVolume(volume, muted)
      studioMusic.play()
      setPlaying(true)
    }
  }

  const stepTrack = (dir: -1 | 1) => {
    if (playlist.length <= 1) {
      studioMusic.seekTo(0)
      return
    }
    const idx = playlist.findIndex((t) => t.id === activeTrack.id)
    const next = playlist[(idx + dir + playlist.length) % playlist.length]
    selectTrack(next, true)
  }

  const handleUploadMp3 = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const id = `song-${Date.now()}`
    const name = file.name.replace(/\.[^/.]+$/, '')
    const url = URL.createObjectURL(file)

    await saveCustomSong({ id, name, blob: file })
    const newItem: PlaylistItem = {
      id,
      title: name,
      artist: lang === 'id' ? 'Lagu Saya' : 'My Song',
      url,
    }
    setCustomSongs((prev) => [...prev, newItem])
    selectTrack(newItem, true)
    e.target.value = ''
  }

  const handleDeleteSong = async (e: React.MouseEvent, item: PlaylistItem) => {
    e.stopPropagation()
    if (item.isBuiltIn) return
    await deleteCustomSong(item.id)
    URL.revokeObjectURL(item.url)
    setCustomSongs((prev) => prev.filter((s) => s.id !== item.id))
    if (activeId === item.id) {
      selectTrack(playlist[0], false)
      setPlaying(false)
    }
  }

  const progressRatio =
    progress.duration > 0 ? Math.min(1, progress.currentTime / progress.duration) : 0

  return (
    <div className="fixed bottom-[86px] right-3 z-40 lg:bottom-5 lg:right-5 print:hidden">
      {/* Mobile collapsed floating vinyl button */}
      {!expanded && (
        <button
          onClick={() => setExpanded(true)}
          title={`${activeTrack.title} — ${activeTrack.artist}`}
          className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-gradient-to-br from-[#231e1d] to-[#120f0e] text-white shadow-[0_10px_24px_-6px_rgba(30,27,25,0.45)] transition active:scale-95 sm:hidden"
        >
          <Disc3
            className={`h-6 w-6 text-[#ff6368] ${playing ? 'animate-vinyl-spin' : ''}`}
          />
          {playing && (
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#00a879]" />
          )}
        </button>
      )}

      {/* Main Vinyl Glass Studio Player */}
      <div
        className={`${
          expanded ? 'block' : 'hidden sm:block'
        } w-[290px] overflow-hidden rounded-[24px] border border-[#e2bebc]/55 bg-white/90 shadow-[0_20px_48px_-14px_rgba(72,36,34,0.22),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 sm:w-[306px] dark:border-white/10 dark:bg-[#191514]/92 dark:shadow-[0_22px_52px_-14px_rgba(0,0,0,0.75)]`}
      >
        {/* Top Now Playing Header */}
        <div
          onClick={() => !expanded && setExpanded(true)}
          className={`flex items-center gap-3 px-3.5 py-3 ${!expanded ? 'cursor-pointer' : ''}`}
        >
          {/* Spinning Vinyl Disc */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              togglePlay()
            }}
            className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2a2422] via-[#141110] to-[#2e2725] shadow-md ring-2 ring-[#ff5a5f]/25 transition hover:scale-105"
          >
            <div
              className={`absolute inset-1 rounded-full border border-white/10 ${
                playing ? 'animate-vinyl-spin' : ''
              }`}
              style={{
                background:
                  'repeating-radial-gradient(circle, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 3px)',
              }}
            />
            <div className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#ff6368] to-[#b52330] text-white shadow-inner">
              {playing ? (
                <Pause className="h-2.5 w-2.5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
              )}
            </div>
          </button>

          {/* Track Title & Live Status */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold tracking-[0.14em] text-[#b52330] uppercase dark:text-[#ff8a8e]">
                {lang === 'id' ? 'Musik Booth' : 'Booth Music'}
              </span>
              {playing && <EqBars />}
            </div>
            <div className="truncate font-display text-[13px] font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
              {activeTrack.title}
            </div>
            <div className="truncate font-mono text-[10px] text-[#8e706f] dark:text-[#a6928e]">
              {activeTrack.artist}
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation()
              setExpanded((ex) => !ex)
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f7efeb] text-[#5a403f] transition hover:bg-[#efe3dd] dark:bg-white/10 dark:text-[#cfc0bc]"
          >
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>

        {/* Expanded Deck: Progress, Transport, Playlist & Upload MP3 */}
        {expanded && (
          <div className="space-y-3 border-t border-[#e2bebc]/35 px-4 pb-4 pt-3 dark:border-white/[0.07]">
            {/* Interactive Progress Scrubber */}
            <div className="space-y-1">
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const ratio = (e.clientX - rect.left) / rect.width
                  studioMusic.seekTo(ratio)
                  setProgress(studioMusic.getProgress())
                }}
                className="relative h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-[#eee3dd] dark:bg-white/10"
              >
                <div
                  style={{ width: `${progressRatio * 100}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#b52330] to-[#ff5a5f] transition-all duration-200"
                />
              </div>
              <div className="flex justify-between font-mono text-[10px] font-medium text-[#8e706f]">
                <span>{formatTime(progress.currentTime)}</span>
                <span>{formatTime(progress.duration)}</span>
              </div>
            </div>

            {/* Transport & Volume Row */}
            <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-[#faf2ee]/90 px-3 py-2 dark:bg-white/[0.05]">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => stepTrack(-1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#5a403f] transition hover:bg-white hover:text-[#1e1b19] dark:text-[#cfc0bc] dark:hover:bg-white/10"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={togglePlay}
                  className="btn-studio-primary flex h-8 w-8 items-center justify-center rounded-full"
                >
                  {playing ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  )}
                </button>
                <button
                  onClick={() => stepTrack(1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#5a403f] transition hover:bg-white hover:text-[#1e1b19] dark:text-[#cfc0bc] dark:hover:bg-white/10"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-1 items-center gap-1.5">
                <button
                  onClick={() => {
                    const nextMuted = !muted
                    setMuted(nextMuted)
                    applyVolume(volume, nextMuted)
                  }}
                  className="text-[#5a403f] hover:text-[#b52330] dark:text-[#cfc0bc]"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    const val = Number(e.target.value)
                    setVolume(val)
                    setMuted(val === 0)
                    applyVolume(val, val === 0)
                  }}
                  className="w-full"
                />
              </div>
            </div>

            {/* Clean Playlist (About You Default + User Uploaded Songs) */}
            <div className="max-h-36 space-y-1 overflow-y-auto pr-0.5">
              {playlist.map((item) => {
                const isSelected = activeTrack.id === item.id
                return (
                  <div
                    key={item.id}
                    onClick={() => selectTrack(item, true)}
                    className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#ffdad8] to-[#ffeceb] text-[#92001b] dark:from-[#461c21] dark:to-[#331619] dark:text-[#ffb3b0]'
                        : 'text-[#5a403f] hover:bg-[#f7efeb] dark:text-[#cfc0bc] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {isSelected && playing ? (
                        <EqBars />
                      ) : item.isBuiltIn ? (
                        <Disc3 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                      ) : (
                        <Music2 className="h-3.5 w-3.5 shrink-0 opacity-70" />
                      )}
                      <div className="min-w-0">
                        <div className="truncate leading-tight">{item.title}</div>
                        <div className="truncate font-mono text-[9px] font-medium opacity-70">
                          {item.artist}
                        </div>
                      </div>
                    </div>

                    {!item.isBuiltIn && (
                      <button
                        onClick={(e) => handleDeleteSong(e, item)}
                        title={lang === 'id' ? 'Hapus lagu' : 'Delete song'}
                        className="shrink-0 rounded-lg p-1 opacity-55 transition hover:bg-black/10 hover:text-[#b52330] hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Upload Custom MP3 Button */}
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              onChange={handleUploadMp3}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#ff5a5f]/50 bg-[#fff5f5]/80 px-3 py-2 text-xs font-bold text-[#b52330] transition hover:border-[#ff5a5f] hover:bg-[#ffdad8]/50 dark:border-[#ff5a5f]/40 dark:bg-[#2c191b] dark:text-[#ffb3b0]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{lang === 'id' ? 'Tambah Lagu MP3 Sendiri' : 'Add Your Own MP3 Song'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
