'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import styles from './ModelViewer.module.css'

type Props = { src: string; label: string; onStatus: (status: SceneStatus) => void }

export type SceneStatus = 'loading' | 'ready' | 'error'

function disposeMaterials(materials: Set<THREE.Material>) {
  const textures = new Set<THREE.Texture>()
  materials.forEach((material) => {
    Object.values(material).forEach((value) => { if (value instanceof THREE.Texture) textures.add(value) })
    material.dispose()
  })
  textures.forEach((texture) => texture.dispose())
}

function disposeModel(model: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  model.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      geometries.add(child.geometry)
      const meshMaterials = Array.isArray(child.material) ? child.material : [child.material]
      meshMaterials.forEach((material) => materials.add(material))
    }
  })
  geometries.forEach((geometry) => geometry.dispose())
  disposeMaterials(materials)
}

/* O modelo em 3D, por cima da imagem parada. Só é baixado quando a pessoa chega perto dele. */
export default function ModelScene({ src, label, onStatus }: Props) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const [ready, setReady] = useState(false)
  const [rotating, setRotating] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const container = canvasRef.current
    if (!container) return
    let disposed = false
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      // Sem WebGL, a imagem do modelo continua no lugar.
      queueMicrotask(() => { if (!disposed) onStatus('error') })
      return () => { disposed = true }
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.NeutralToneMapping
    // O modelo não se mexe, quem gira é a câmera: a sombra é calculada uma vez só.
    renderer.shadowMap.enabled = true
    renderer.shadowMap.autoUpdate = false
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(2.1, 0.7, 3.6)
    // Luz de estúdio: ambiente claro em volta e uma luz principal que faz a sombra no chão.
    const studio = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const light = studio.fromScene(room, 0.04, 0.1, 100, { size: 64 })
    room.dispose()
    studio.dispose()
    scene.environment = light.texture
    scene.environmentIntensity = 0.55
    const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.6)
    keyLight.position.set(3, 5, 3)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.radius = 6
    keyLight.shadow.normalBias = 0.02
    Object.assign(keyLight.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.1, far: 14 })
    scene.add(keyLight)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.22 }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    const controls = new OrbitControls(camera, renderer.domElement)
    controlsRef.current = controls
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enableZoom = false
    controls.enablePan = false
    controls.autoRotateSpeed = 0.6
    controls.minPolarAngle = Math.PI / 4
    controls.maxPolarAngle = Math.PI / 1.8
    // OrbitControls sets touch-action:none. On touch screens keep page swipes
    // available; rotation remains accessible through the three toolbar buttons.
    const touch = window.matchMedia('(pointer: coarse)')
    const syncInput = () => {
      controls.disconnect()
      if (!touch.matches) controls.connect(renderer.domElement)
      else renderer.domElement.style.touchAction = 'auto'
    }
    syncInput()
    touch.addEventListener('change', syncInput)
    const clay = new THREE.MeshStandardMaterial({ color: 0x9f9b8f, roughness: 0.65 })
    // Os arquivos saem de `npm run modelos` neste formato.
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    let model: THREE.Object3D | null = null
    let frame = 0
    let visible = true
    let lastTime = 0
    const animate = (time: number) => {
      if (disposed || !visible || document.hidden) { frame = 0; return }
      controls.update(lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0)
      lastTime = time
      renderer.render(scene, camera)
      frame = requestAnimationFrame(animate)
    }
    const updatePlayback = () => {
      if (disposed) return
      if (visible && !document.hidden) {
        if (!frame) { lastTime = 0; frame = requestAnimationFrame(animate) }
      } else { cancelAnimationFrame(frame); frame = 0 }
    }
    const resize = () => {
      if (disposed) return
      const width = Math.max(1, container.clientWidth)
      const height = Math.max(1, container.clientHeight)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      updatePlayback()
    })
    visibilityObserver.observe(container)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotionChange = () => { if (motion.matches) setRotating(false) }
    motion.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', updatePlayback)
    const teardown = () => {
      if (disposed) return
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      motion.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', updatePlayback)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      controls.dispose()
      touch.removeEventListener('change', syncInput)
      controlsRef.current = null
      if (model) disposeModel(model)
      else clay.dispose()
      floor.geometry.dispose()
      floor.material.dispose()
      light.dispose()
      scene.clear()
      renderer.dispose()
      renderer.domElement.remove()
    }
    const onContextLost = (event: Event) => {
      event.preventDefault()
      if (!disposed) { onStatus('error'); teardown() }
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)
    resize()
    updatePlayback()
    loader.load(src, (gltf) => {
      if (disposed) { disposeModel(gltf.scene); return }
      model = gltf.scene
      const originals = new Set<THREE.Material>()
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const materials = Array.isArray(child.material) ? child.material : [child.material]
          materials.forEach((material) => originals.add(material))
          child.material = clay
          child.castShadow = true
          child.receiveShadow = true
        }
      })
      disposeMaterials(originals)
      const box = new THREE.Box3().setFromObject(model)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const maxDimension = Math.max(size.x, size.y, size.z)
      if (!Number.isFinite(maxDimension) || maxDimension <= 0) { onStatus('error'); teardown(); return }
      const scale = 2.4 / maxDimension
      model.scale.setScalar(scale)
      model.position.sub(center.multiplyScalar(scale))
      model.position.y += 0.08
      floor.position.y = 0.078 - size.y * scale / 2
      scene.add(model, floor)
      renderer.shadowMap.needsUpdate = true
      setReady(true)
      onStatus('ready')
    }, undefined, () => {
      if (!disposed) { onStatus('error'); teardown() }
    })
    return () => { teardown(); onStatus('loading') }
  }, [src, onStatus])

  useEffect(() => { if (controlsRef.current) controlsRef.current.autoRotate = rotating }, [rotating])

  const rotate = (direction: number) => {
    const controls = controlsRef.current
    if (!controls) return
    setRotating(false)
    controls.autoRotate = false
    controls.rotateLeft(direction * Math.PI / 12)
    controls.update()
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      rotate(event.key === 'ArrowLeft' ? 1 : -1)
    }
  }

  return (
    <div className={styles.scene} data-ready={ready} role="group" aria-label={`Modelo 3D interativo: ${label}`}>
      <div ref={canvasRef} className={styles.canvas} tabIndex={ready ? 0 : -1}
        role="group" aria-label="Use os botões de giro ou as setas do teclado para girar o modelo" onKeyDown={handleKeyDown} />
      {ready && (
        <div className={styles.toolbar}>
          <button type="button" onClick={() => rotate(1)} aria-label="Girar modelo para a esquerda">←</button>
          <button type="button" onClick={() => setRotating((value) => !value)} data-on={rotating}>{rotating ? 'Pausar giro' : 'Girar modelo'}</button>
          <button type="button" onClick={() => rotate(-1)} aria-label="Girar modelo para a direita">→</button>
        </div>
      )}
    </div>
  )
}
