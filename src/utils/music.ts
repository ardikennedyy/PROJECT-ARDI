export const DEFAULT_TRACK = {
  id: 'default-about-you',
  title: 'About You',
  artist: 'The 1975',
  src: '/music/about-you.mp3',
}

class StudioMusicEngine {
  private audio: HTMLAudioElement | null = null
  private currentSrc: string = DEFAULT_TRACK.src
  private volume = 0.5

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null
    if (!this.audio) {
      this.audio = new Audio(this.currentSrc)
      this.audio.loop = true
      this.audio.preload = 'metadata'
      this.audio.volume = this.volume
    }
    return this.audio
  }

  public setSource(src: string) {
    if (this.currentSrc === src && this.audio) return
    this.pause()
    this.currentSrc = src
    this.audio = new Audio(src)
    this.audio.loop = true
    this.audio.preload = 'metadata'
    this.audio.volume = this.volume
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v))
    if (this.audio) {
      this.audio.volume = this.volume
    }
  }

  public play(): Promise<void> {
    const audio = this.ensureAudio()
    if (!audio) return Promise.resolve()
    audio.volume = this.volume
    return audio.play().catch(() => {})
  }

  public pause() {
    if (this.audio) {
      this.audio.pause()
    }
  }

  public getProgress(): { currentTime: number; duration: number } {
    const audio = this.ensureAudio()
    if (!audio) return { currentTime: 0, duration: 0 }
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0
    return { currentTime: audio.currentTime || 0, duration }
  }

  public seekTo(ratio: number) {
    const audio = this.ensureAudio()
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      const clamped = Math.max(0, Math.min(1, ratio))
      audio.currentTime = clamped * audio.duration
    }
  }
}

export const studioMusic = new StudioMusicEngine()
