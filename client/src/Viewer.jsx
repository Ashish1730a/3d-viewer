import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

function Viewer({
  backgroundColor,
  wireframe,
  modelFiles,
  isLoading,
  loadError,
  onLoadingChange,
  onLoadErrorChange,
}) {
  const mountRef = useRef(null)
  const sceneRef = useRef(null)
  const loadedModelRef = useRef(null)
  const wireframeRef = useRef(wireframe)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let isActive = true
    let loadedModel = null
    const objectUrls = []
    const files = modelFiles || []
    const modelFile = files.find((file) => /\.(glb|gltf)$/i.test(file.name))

    if (files.length > 0 && !modelFile) {
      onLoadErrorChange('Select a .glb or .gltf model file.')
      onLoadingChange(false)
      return
    }

    let modelUrl = '/models/helmet.glb'
    let manager

    if (modelFile) {
      const fileUrls = new Map()

      // Keep local URLs for the model and any files it refers to.
      files.forEach((file) => {
        const fileUrl = URL.createObjectURL(file)
        objectUrls.push(fileUrl)
        fileUrls.set(file.name.toLowerCase(), fileUrl)
      })

      modelUrl = fileUrls.get(modelFile.name.toLowerCase())
      manager = new THREE.LoadingManager()
      manager.setURLModifier((url) => {
        const filePath = decodeURIComponent(url.split(/[?#]/)[0])
        const fileName = filePath.split(/[\\/]/).pop().toLowerCase()
        return fileUrls.get(fileName) || url
      })
    }

    // Scene is the 3D world. Camera is the eye. Renderer draws it onto a canvas.
    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(2.4, 1.5, 3.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06

    // Basic light so the shape is not pure black.
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.4)
    directionalLight.position.set(4, 6, 3)
    scene.add(ambientLight, directionalLight)

    let frameId = 0

    function resize() {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (width === 0 || height === 0) return

      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }

    function animate() {
      frameId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }

    resize()
    animate()

    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    const loader = new GLTFLoader(manager)
    loader.load(
      modelUrl,
      (gltf) => {
        if (!isActive) {
          disposeModel(gltf.scene)
          return
        }

        loadedModel = gltf.scene
        loadedModelRef.current = loadedModel
        setModelWireframe(loadedModel, wireframeRef.current)
        scene.add(loadedModel)
        onLoadErrorChange('')
        onLoadingChange(false)
        objectUrls.forEach((url) => URL.revokeObjectURL(url))

        // Find the model size so the camera can show the whole model.
        const bounds = new THREE.Box3().setFromObject(loadedModel)
        const size = bounds.getSize(new THREE.Vector3())
        const center = bounds.getCenter(new THREE.Vector3())
        const largestSide = Math.max(size.x, size.y, size.z)
        const distance =
          (largestSide / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.6

        controls.target.copy(center)
        camera.position.set(
          center.x + distance * 0.65,
          center.y + distance * 0.45,
          center.z + distance,
        )
        camera.near = Math.max(largestSide / 1000, 0.01)
        camera.far = Math.max(distance * 20, camera.near * 100)
        camera.updateProjectionMatrix()
        controls.minDistance = largestSide * 0.2
        controls.maxDistance = distance * 10
        controls.update()
      },
      undefined,
      (error) => {
        if (isActive) {
          console.error('Could not load the 3D model:', error)
          onLoadErrorChange(
            'The model could not be loaded. For .gltf files, include its related files.',
          )
          onLoadingChange(false)
        }
        objectUrls.forEach((url) => URL.revokeObjectURL(url))
      },
    )

    return () => {
      isActive = false
      cancelAnimationFrame(frameId)
      observer.disconnect()
      controls.dispose()
      if (loadedModel) {
        disposeModel(loadedModel)
        if (loadedModelRef.current === loadedModel) {
          loadedModelRef.current = null
        }
      }
      objectUrls.forEach((url) => URL.revokeObjectURL(url))
      renderer.dispose()
      mount.removeChild(renderer.domElement)
      sceneRef.current = null
    }
  }, [modelFiles, onLoadErrorChange, onLoadingChange])

  // Change only the background so the model and camera stay as they are.
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(backgroundColor)
    }
  }, [backgroundColor])

  useEffect(() => {
    wireframeRef.current = wireframe
    if (loadedModelRef.current) {
      setModelWireframe(loadedModelRef.current, wireframe)
    }
  }, [wireframe])

  return (
    <section className="viewer-card" aria-label="3D viewer">
      <p className="viewer-label">Preview</p>
      <div className="viewer" ref={mountRef} />
      {(isLoading || loadError) && (
        <p className="viewer-message" role={loadError ? 'alert' : 'status'}>
          {loadError || 'Loading sample model...'}
        </p>
      )}
    </section>
  )
}

function disposeModel(model) {
  model.traverse((object) => {
    if (!object.isMesh) return

    object.geometry.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (value instanceof THREE.Texture) value.dispose()
      })
      material.dispose()
    })
  })
}

function setModelWireframe(model, enabled) {
  model.traverse((object) => {
    if (!object.isMesh) return

    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach((material) => {
      material.wireframe = enabled
      material.needsUpdate = true
    })
  })
}

export default Viewer
