import React from 'react'
import {
  AnalogEffects,
  AppStep,
  CameraFilterId,
  EditorCustomization,
  Language,
  PhotoboothTemplate,
  SavedAlbumItem,
  SessionConfig,
} from './types'
import { PHOTOBOOTH_TEMPLATES } from './data/templates'
import {
  deleteAlbumItem,
  deleteCustomTemplate,
  loadCustomTemplates,
  loadSavedAlbum,
  saveAlbumItem,
  saveCustomTemplate,
} from './utils/storage'
import { Header } from './components/Header'
import { HomeScreen } from './components/HomeScreen'
import { GalleryScreen } from './components/GalleryScreen'
import { SessionPrepScreen } from './components/SessionPrepScreen'
import { LiveCameraScreen } from './components/LiveCameraScreen'
import { EditorScreen } from './components/EditorScreen'
import { ResultScreen } from './components/ResultScreen'
import { CustomFrameModal } from './components/CustomFrameModal'
import { AlbumModal } from './components/AlbumModal'
import { CreatorProfileModal } from './components/CreatorProfileModal'
import { StudioMusicPill } from './components/StudioMusicPill'
import { useSmoothScroll } from './hooks/useSmoothScroll'

function createDefaultCustomization(
  template: PhotoboothTemplate,
  filterId: CameraFilterId,
  analogEffects: AnalogEffects,
): EditorCustomization {
  const today = new Date()
  const formattedDate = today.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  return {
    pattern: 'solid',
    customColor: null,
    customBgDataUrl: null,
    stickers: [],
    doodles: [],
    footerTitle: template.footerLeft,
    footerDate: template.footerRight || formattedDate.toUpperCase(),
    filterOverride: filterId,
    analogEffects,
    photoTransforms: {},
  }
}

export default function App() {
  const [lang, setLang] = React.useState<Language>('id')
  const [darkMode, setDarkMode] = React.useState(false)
  const [step, setStep] = React.useState<AppStep>('home')

  // Local persisted custom frames & saved album
  const [customTemplates, setCustomTemplates] = React.useState<PhotoboothTemplate[]>(() =>
    loadCustomTemplates(),
  )
  const [albumItems, setAlbumItems] = React.useState<SavedAlbumItem[]>(() => loadSavedAlbum())
  const [showCustomBuilder, setShowCustomBuilder] = React.useState(false)
  const [showAlbum, setShowAlbum] = React.useState(false)
  const [showCreator, setShowCreator] = React.useState(false)

  // Silky inertial smooth scroll (auto-pauses when modals are open)
  useSmoothScroll(!showCustomBuilder && !showAlbum && !showCreator)

  const [selectedTemplate, setSelectedTemplate] = React.useState<PhotoboothTemplate>(
    PHOTOBOOTH_TEMPLATES[0],
  )
  const [sessionConfig, setSessionConfig] = React.useState<SessionConfig>({
    poseCount: 4,
    printPackage: '1-sheet',
    paymentMethod: 'qris',
    timerSeconds: 3,
    allowRetake: true,
    saveBoomerang: true,
    lightingMode: 'softbox',
  })

  const [filterId, setFilterId] = React.useState<CameraFilterId>('natural')
  const [analogEffects, setAnalogEffects] = React.useState<AnalogEffects>({
    filmGrain: false,
    dateStamp: false,
    vignette: false,
  })
  const [photos, setPhotos] = React.useState<(string | null)[]>([null, null, null, null])
  const [customization, setCustomization] = React.useState<EditorCustomization>(() =>
    createDefaultCustomization(PHOTOBOOTH_TEMPLATES[0], 'natural', {
      filmGrain: false,
      dateStamp: false,
      vignette: false,
    }),
  )

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const hasCapturedAny = photos.some(Boolean)
  const allCaptured = photos.length > 0 && photos.every(Boolean)

  const handleSelectTemplate = (template: PhotoboothTemplate) => {
    setSelectedTemplate(template)
    setSessionConfig((prev) => ({
      ...prev,
      poseCount: template.defaultPoses,
    }))
    setPhotos(Array(template.defaultPoses).fill(null))
    setCustomization(createDefaultCustomization(template, filterId, analogEffects))
    setStep('prep')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSaveCustomTemplate = (tpl: PhotoboothTemplate) => {
    setCustomTemplates(saveCustomTemplate(tpl))
  }

  const handleDeleteCustomTemplate = (id: string) => {
    setCustomTemplates(deleteCustomTemplate(id))
  }

  const handleStartSession = () => {
    setPhotos(Array(sessionConfig.poseCount).fill(null))
    setCustomization((prev) => ({
      ...createDefaultCustomization(selectedTemplate, filterId, analogEffects),
      footerTitle: prev.footerTitle || selectedTemplate.footerLeft,
      footerDate: prev.footerDate || selectedTemplate.footerRight,
    }))
    setStep('camera')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCapturePhoto = React.useCallback((index: number, dataUrl: string) => {
    setPhotos((prev) => {
      const next = [...prev]
      next[index] = dataUrl
      return next
    })
  }, [])

  const handleRetakeLast = () => {
    setPhotos((prev) => {
      const next = [...prev]
      for (let i = next.length - 1; i >= 0; i--) {
        if (next[i] !== null) {
          next[i] = null
          break
        }
      }
      return next
    })
  }

  const handleSwapPhotos = (idxA: number, idxB: number) => {
    setPhotos((prev) => {
      const next = [...prev]
      const temp = next[idxA]
      next[idxA] = next[idxB]
      next[idxB] = temp
      return next
    })
    setCustomization((prev) => {
      const tr = { ...(prev.photoTransforms ?? {}) }
      const tempTr = tr[idxA]
      if (tr[idxB]) tr[idxA] = tr[idxB]
      else delete tr[idxA]
      if (tempTr) tr[idxB] = tempTr
      else delete tr[idxB]
      return { ...prev, photoTransforms: tr }
    })
  }

  const handleProceedToEditor = () => {
    setCustomization((prev) => ({
      ...prev,
      filterOverride: filterId,
      analogEffects,
    }))
    setStep('editor')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleResetCustomization = () => {
    setCustomization(createDefaultCustomization(selectedTemplate, filterId, analogEffects))
  }

  const handleFinishEditor = () => {
    setStep('result')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAutoSaveToAlbum = React.useCallback(
    (dataUrl: string) => {
      const item: SavedAlbumItem = {
        id: `${Date.now()}`,
        createdAt: new Date().toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
        templateName: selectedTemplate.name,
        poseCount: sessionConfig.poseCount,
        dataUrl,
      }
      setAlbumItems(saveAlbumItem(item))
    },
    [selectedTemplate.name, sessionConfig.poseCount],
  )

  const handleDeleteAlbumItem = (id: string) => {
    setAlbumItems(deleteAlbumItem(id))
  }

  const handleStartOver = () => {
    setPhotos(Array(selectedTemplate.defaultPoses).fill(null))
    setStep('gallery')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBackToHome = () => {
    setPhotos(Array(selectedTemplate.defaultPoses).fill(null))
    setStep('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const canNavigateTo = (target: AppStep) => {
    if (target === 'home' || target === 'gallery' || target === 'prep' || target === 'camera') {
      return true
    }
    if (target === 'editor') return hasCapturedAny
    if (target === 'result') return allCaptured
    return false
  }

  return (
    <div className="min-h-screen overflow-x-hidden pb-32 text-[#1e1b19] transition-colors duration-300 lg:pb-20 dark:text-[#f7efeb]">
      <Header
        currentStep={step}
        onStepClick={(s) => {
          setStep(s)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        canNavigateTo={canNavigateTo}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        albumCount={albumItems.length}
        onOpenAlbum={() => setShowAlbum(true)}
        onOpenCreator={() => setShowCreator(true)}
      />

      <div key={step} className="animate-page-enter">
        {step === 'home' && (
          <HomeScreen
            lang={lang}
            albumCount={albumItems.length}
            onStartPhoto={() => {
              setStep('gallery')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onSelectFeaturedTemplate={handleSelectTemplate}
            onOpenAlbum={() => setShowAlbum(true)}
            onOpenCustomBuilder={() => setShowCustomBuilder(true)}
          />
        )}

        {step === 'gallery' && (
          <GalleryScreen
            lang={lang}
            customTemplates={customTemplates}
            onSelectTemplate={handleSelectTemplate}
            onOpenCustomBuilder={() => setShowCustomBuilder(true)}
            onDeleteCustomTemplate={handleDeleteCustomTemplate}
          />
        )}

        {step === 'prep' && (
          <SessionPrepScreen
            lang={lang}
            template={selectedTemplate}
            config={sessionConfig}
            filterId={filterId}
            analogEffects={analogEffects}
            sessionTitle={customization.footerTitle}
            sessionDate={customization.footerDate}
            onChangeConfig={setSessionConfig}
            onSelectPreset={(nextFilter, nextAnalog) => {
              setFilterId(nextFilter)
              setAnalogEffects(nextAnalog)
            }}
            onChangeSessionTitle={(val) =>
              setCustomization((prev) => ({ ...prev, footerTitle: val }))
            }
            onChangeSessionDate={(val) =>
              setCustomization((prev) => ({ ...prev, footerDate: val }))
            }
            onStartSession={handleStartSession}
            onBack={() => setStep('gallery')}
          />
        )}

        {step === 'camera' && (
          <LiveCameraScreen
            lang={lang}
            template={selectedTemplate}
            config={sessionConfig}
            photos={photos}
            filterId={filterId}
            analogEffects={analogEffects}
            onChangeFilter={setFilterId}
            onChangeAnalog={setAnalogEffects}
            onChangeTimer={(sec) =>
              setSessionConfig((prev) => ({ ...prev, timerSeconds: sec }))
            }
            onCapturePhoto={handleCapturePhoto}
            onRetakeLast={handleRetakeLast}
            onProceedToEditor={handleProceedToEditor}
          />
        )}

        {step === 'editor' && (
          <EditorScreen
            lang={lang}
            template={selectedTemplate}
            poseCount={sessionConfig.poseCount}
            photos={photos}
            customization={customization}
            onSwapPhotos={handleSwapPhotos}
            onChangeCustomization={setCustomization}
            onResetCustomization={handleResetCustomization}
            onFinish={handleFinishEditor}
          />
        )}

        {step === 'result' && (
          <ResultScreen
            lang={lang}
            template={selectedTemplate}
            poseCount={sessionConfig.poseCount}
            photos={photos}
            customization={customization}
            onAutoSaveToAlbum={handleAutoSaveToAlbum}
            onBackToEditor={() => setStep('editor')}
            onStartOver={handleStartOver}
            onBackToHome={handleBackToHome}
          />
        )}
      </div>

      {/* Persistent Floating Studio Music Controller */}
      <StudioMusicPill lang={lang} />

      {/* Modals */}
      <CustomFrameModal
        open={showCustomBuilder}
        lang={lang}
        nextNumber={PHOTOBOOTH_TEMPLATES.length + customTemplates.length + 1}
        onClose={() => setShowCustomBuilder(false)}
        onSave={handleSaveCustomTemplate}
      />

      <AlbumModal
        open={showAlbum}
        lang={lang}
        items={albumItems}
        onClose={() => setShowAlbum(false)}
        onDelete={handleDeleteAlbumItem}
      />

      <CreatorProfileModal
        open={showCreator}
        lang={lang}
        onClose={() => setShowCreator(false)}
      />
    </div>
  )
}
