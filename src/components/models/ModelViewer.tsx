'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { SceneStatus } from './ModelScene'
import styles from './ModelViewer.module.css'

const ModelScene = dynamic(() => import('./ModelScene'), { ssr: false })

type Props = { src: string; still: string; label: string; active?: boolean }

/* Imagem do modelo com a barra de giro. O 3D entra por cima quando o modelo está ativo e perto da tela. */
export default function ModelViewer({ src, still, label, active = true }: Props) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [status, setStatus] = useState<SceneStatus>('loading')
  const live = near && active

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '200px' })
    observer.observe(viewer)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={viewerRef} className={styles.viewer}>
      <div className={styles.still}>
        <Image src={still} alt={status === 'ready' ? '' : label} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 38vw" />
      </div>
      {live && status !== 'error' && <ModelScene key={src} src={src} label={label} onStatus={setStatus} />}
      {status !== 'ready' && (
        <p className={styles.toolbar} role="status">
          {status === 'error' ? 'O 3D não abriu neste aparelho. Esta é a imagem do modelo.' : live ? 'Carregando o 3D' : ''}
        </p>
      )}
    </div>
  )
}
