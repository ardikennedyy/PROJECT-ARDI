import { PhotoboothTemplate, SavedAlbumItem } from '../types'

const ALBUM_KEY = 'kilatstudio_album_v1'
const CUSTOM_TEMPLATES_KEY = 'kilatstudio_custom_templates_v1'

export function loadSavedAlbum(): SavedAlbumItem[] {
  try {
    const raw = localStorage.getItem(ALBUM_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveAlbumItem(item: SavedAlbumItem): SavedAlbumItem[] {
  const existing = loadSavedAlbum().filter((x) => x.id !== item.id)
  const candidates = [item, ...existing].slice(0, 15)

  // Try saving full list, progressively trimming oldest items if quota is tight
  for (let limit = candidates.length; limit >= 1; limit--) {
    const slice = candidates.slice(0, limit)
    try {
      localStorage.setItem(ALBUM_KEY, JSON.stringify(slice))
      return slice
    } catch {
      // quota exceeded, retry with fewer items
    }
  }
  return existing
}

export function deleteAlbumItem(id: string): SavedAlbumItem[] {
  const next = loadSavedAlbum().filter((x) => x.id !== id)
  try {
    localStorage.setItem(ALBUM_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
  return next
}

export function loadCustomTemplates(): PhotoboothTemplate[] {
  try {
    const raw = localStorage.getItem(CUSTOM_TEMPLATES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCustomTemplate(template: PhotoboothTemplate): PhotoboothTemplate[] {
  const existing = loadCustomTemplates().filter((t) => t.id !== template.id)
  const next = [template, ...existing]
  try {
    localStorage.setItem(CUSTOM_TEMPLATES_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
  return next
}

export function deleteCustomTemplate(id: string): PhotoboothTemplate[] {
  const next = loadCustomTemplates().filter((t) => t.id !== id)
  try {
    localStorage.setItem(CUSTOM_TEMPLATES_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
  return next
}
