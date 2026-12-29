import { useState } from 'react'

function Controls({
  backgroundColor,
  onBackgroundChange,
  wireframe,
  onWireframeChange,
  onModelFilesChange,
  isUploadingModel,
  serverUploadStatus,
  serverUploadError,
  uploadedModelUrl,
  savedSettings,
  selectedSettingsId,
  onRestoreSettings,
  onSaveSettings,
  isSavingSettings,
  settingsStatus,
  settingsError,
}) {
  const [uploadError, setUploadError] = useState('')
  const [uploadStatus, setUploadStatus] = useState('')

  function handleFileChange(event) {
    const selectedFiles = Array.from(event.target.files || [])
    if (selectedFiles.length === 0) return

    const modelFiles = selectedFiles.filter((file) => /\.(glb|gltf)$/i.test(file.name))
    const unsupportedFiles = selectedFiles.filter(
      (file) => !/\.(glb|gltf|bin|png|jpe?g|webp)$/i.test(file.name),
    )

    if (modelFiles.length !== 1) {
      setUploadError('Select exactly one .glb or .gltf model file.')
      setUploadStatus('')
      event.target.value = ''
      return
    }

    if (unsupportedFiles.length > 0) {
      setUploadError('A selected file type is not supported.')
      setUploadStatus('')
      event.target.value = ''
      return
    }

    onModelFilesChange(selectedFiles)
    setUploadError('')
    setUploadStatus(`${modelFiles[0].name} selected.`)
    event.target.value = ''
  }

  return (
    <aside className="panel">
      <div>
        <h2>Controls</h2>
        <p className="hint">
          Load a model and adjust how it looks in the preview.
        </p>
      </div>

      <label className="field">
        <span>Background color</span>
        <input
          className="color-input"
          type="color"
          value={backgroundColor}
          onChange={(event) => onBackgroundChange(event.target.value)}
        />
      </label>

      <label className="field">
        <span>Upload GLB or GLTF</span>
        <input
          type="file"
          accept=".glb,.gltf,.bin,.png,.jpg,.jpeg,.webp"
          multiple
          disabled={isUploadingModel}
          onChange={handleFileChange}
        />
      </label>
      <p className="field-hint">
        For a .gltf model with separate files, select its .bin and texture files too.
      </p>
      {uploadError && (
        <p className="upload-message upload-error" role="alert">
          {uploadError}
        </p>
      )}
      {uploadStatus && (
        <p className="upload-message upload-success" role="status">
          {uploadStatus}
        </p>
      )}
      {serverUploadError && (
        <p className="upload-message upload-error" role="alert">{serverUploadError}</p>
      )}
      {serverUploadStatus && (
        <p className="upload-message upload-success" role="status">{serverUploadStatus}</p>
      )}
      {uploadedModelUrl && (
        <a className="uploaded-model-link" href={uploadedModelUrl} target="_blank" rel="noreferrer">
          Open server copy
        </a>
      )}

      <label className="toggle">
        <input
          type="checkbox"
          checked={wireframe}
          onChange={(event) => onWireframeChange(event.target.checked)}
        />
        <span>Wireframe</span>
      </label>

      <div className="settings-actions">
        <button type="button" onClick={onSaveSettings} disabled={isSavingSettings}>
          {isSavingSettings ? 'Saving...' : 'Save settings'}
        </button>
        <label className="field">
          <span>Saved settings</span>
          <select
            value={selectedSettingsId}
            onChange={(event) => onRestoreSettings(event.target.value)}
          >
            <option value="">Choose a saved configuration</option>
            {savedSettings.map((settings) => (
              <option key={settings._id} value={settings._id}>
                {new Date(settings.timestamp).toLocaleString()} | {settings.backgroundColor} |{' '}
                {settings.wireframe ? 'Wireframe on' : 'Wireframe off'}
              </option>
            ))}
          </select>
        </label>
        {settingsError && (
          <p className="upload-message upload-error" role="alert">{settingsError}</p>
        )}
        {settingsStatus && (
          <p className="upload-message" role="status">{settingsStatus}</p>
        )}
      </div>
    </aside>
  )
}

export default Controls
