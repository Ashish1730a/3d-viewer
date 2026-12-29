import { useEffect, useState } from 'react'
import Viewer from './Viewer.jsx'
import Controls from './Controls.jsx'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function App() {
  // This color is shared by the control panel and the 3D scene.
  const [backgroundColor, setBackgroundColor] = useState('#e8e4dc')
  const [wireframe, setWireframe] = useState(false)
  const [modelFiles, setModelFiles] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [serverUploadStatus, setServerUploadStatus] = useState('')
  const [serverUploadError, setServerUploadError] = useState('')
  const [uploadedModelUrl, setUploadedModelUrl] = useState('')
  const [isUploadingModel, setIsUploadingModel] = useState(false)
  const [savedSettings, setSavedSettings] = useState([])
  const [selectedSettingsId, setSelectedSettingsId] = useState('')
  const [settingsStatus, setSettingsStatus] = useState('Loading saved settings...')
  const [settingsError, setSettingsError] = useState('')
  const [isSavingSettings, setIsSavingSettings] = useState(false)

  useEffect(() => {
    let isActive = true

    async function loadSavedSettings() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/settings`)
        const settings = await response.json()

        if (!response.ok) {
          throw new Error(settings.message || 'Could not fetch saved settings.')
        }

        if (isActive) {
          setSavedSettings(settings)
          setSettingsStatus(
            settings.length > 0 ? 'Saved settings loaded.' : 'No settings saved yet.',
          )
        }
      } catch (error) {
        console.error('Could not fetch saved settings:', error)
        if (isActive) {
          setSettingsStatus('')
          setSettingsError('Could not load saved settings. Check that the backend is running.')
        }
      }
    }

    loadSavedSettings()

    return () => {
      isActive = false
    }
  }, [])

  async function handleModelFilesChange(files) {
    setModelFiles(files)
    setIsLoading(true)
    setLoadError('')
    setServerUploadError('')
    setServerUploadStatus('Uploading model to the server...')
    setUploadedModelUrl('')
    setIsUploadingModel(true)

    const modelFile = files.find((file) => /\.(glb|gltf)$/i.test(file.name))
    if (!modelFile) {
      setServerUploadStatus('')
      setServerUploadError('Select a .glb or .gltf model file.')
      setIsUploadingModel(false)
      return
    }

    const formData = new FormData()
    formData.append('model', modelFile)

    try {
      const response = await fetch(`${API_BASE_URL}/api/models/upload`, {
        method: 'POST',
        body: formData,
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'The model could not be uploaded.')
      }

      setUploadedModelUrl(result.url)
      setServerUploadStatus('Model saved on the server.')
    } catch (error) {
      console.error('Could not upload model to the server:', error)
      setServerUploadStatus('')
      setServerUploadError(error.message || 'Could not upload model to the server.')
    } finally {
      setIsUploadingModel(false)
    }
  }

  async function handleSaveSettings() {
    setIsSavingSettings(true)
    setSettingsError('')
    setSettingsStatus('Saving settings...')

    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backgroundColor, wireframe }),
      })
      const settings = await response.json()

      if (!response.ok) {
        throw new Error(settings.message || 'The settings could not be saved.')
      }

      setSavedSettings((currentSettings) => [settings, ...currentSettings])
      setSelectedSettingsId(settings._id)
      setSettingsStatus('Settings saved.')
    } catch (error) {
      console.error('Could not save viewer settings:', error)
      setSettingsStatus('')
      setSettingsError(error.message || 'Could not save viewer settings.')
    } finally {
      setIsSavingSettings(false)
    }
  }

  function handleRestoreSettings(settingsId) {
    setSelectedSettingsId(settingsId)
    const settings = savedSettings.find((item) => item._id === settingsId)

    if (!settings) return

    setBackgroundColor(settings.backgroundColor)
    setWireframe(settings.wireframe)
    setSettingsError('')
    setSettingsStatus('Saved settings restored.')
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Product viewer</p>
          <h1>3D Product Viewer</h1>
        </div>
        <p className="topbar-note">
          Inspect the sample model. Drag to rotate, scroll to zoom, and right-drag to pan.
        </p>
      </header>

      <main className="layout">
        <Viewer
          backgroundColor={backgroundColor}
          wireframe={wireframe}
          modelFiles={modelFiles}
          isLoading={isLoading}
          loadError={loadError}
          onLoadingChange={setIsLoading}
          onLoadErrorChange={setLoadError}
        />
        <Controls
          backgroundColor={backgroundColor}
          onBackgroundChange={setBackgroundColor}
          wireframe={wireframe}
          onWireframeChange={setWireframe}
          onModelFilesChange={handleModelFilesChange}
          isUploadingModel={isUploadingModel}
          serverUploadStatus={serverUploadStatus}
          serverUploadError={serverUploadError}
          uploadedModelUrl={uploadedModelUrl}
          savedSettings={savedSettings}
          selectedSettingsId={selectedSettingsId}
          onRestoreSettings={handleRestoreSettings}
          onSaveSettings={handleSaveSettings}
          isSavingSettings={isSavingSettings}
          settingsStatus={settingsStatus}
          settingsError={settingsError}
        />
      </main>
    </div>
  )
}

export default App
