'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { WHATSAPP_URL } from '@/lib/contact'
import styles from './BomJesusHero.module.css'

const DESKTOP_SCRUB_SRC = '/experiences/bom-jesus/media/scroll-v9/bom-jesus-scroll-v9-desktop.mp4'
const MOBILE_SCRUB_SRC = '/experiences/bom-jesus/media/scroll-v9/bom-jesus-scroll-v9-mobile.mp4'
const START_POSTER_SRC = '/experiences/bom-jesus/media/scroll-v9/bom-jesus-scroll-v9-start.webp'
const START_POSTER_AVIF_SRC = '/experiences/bom-jesus/media/scroll-v9/bom-jesus-scroll-v9-start.avif'
const START_POSTER_MOBILE_SRC = '/experiences/bom-jesus/media/scroll-v9/bom-jesus-scroll-v9-start-mobile.webp'
const START_POSTER_MOBILE_AVIF_SRC = '/experiences/bom-jesus/media/scroll-v9/bom-jesus-scroll-v9-start-mobile.avif'
const ROOM_SRC = '/projects/autorais/rafael-dayane/abertura-mobile'
// Evita baixar a foto da sala em telas horizontais, onde ela fica oculta.
const EMPTY_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const CABIN_IFRAME_SRC = '/experiences/bom-jesus/index.html?v=topaz-r036-20261109'

const CHAPTERS = [
  { step: '01 / 04 · CABINE PPF', title: 'Chegada · Porsche Taycan no Box 03' },
  { step: '02 / 04 · AUTOMAÇÃO LUMÍNICA', title: 'Onda de dimerização & ignição 100% LED' },
  { step: '03 / 04 · BOX 03 & ACERVO', title: 'Órbita 180° · Porsche Taycan & Senna' },
  { step: '04 / 04 · VISÃO GERAL', title: 'Abertura da cabine interativa 4K' },
] as const

export default function BomJesusHero() {
  const trackRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const pendingExploreRef = useRef(false)
  const portraitHandoffRef = useRef(false)

  const [overview, setOverview] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [introVisible, setIntroVisible] = useState(true)
  const [handoffActive, setHandoffActive] = useState(false)
  const [iframeActive, setIframeActive] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const [atStart, setAtStart] = useState(true)
  const [chapterIdx, setChapterIdx] = useState(0)

  const handleIframeLoad = useCallback(() => {
    if (pendingExploreRef.current) {
      pendingExploreRef.current = false
      frameRef.current?.contentWindow?.postMessage({ type: 'ameno:explore' }, window.location.origin)
    }
  }, [])

  const jumpToInteractive = useCallback((triggerExplore: boolean) => {
    setIframeActive(true)
    const track = trackRef.current
    const isPortrait = typeof window !== 'undefined' && window.matchMedia('(orientation: portrait)').matches

    if (isPortrait) {
      portraitHandoffRef.current = true
      setHandoffActive(true)
      videoRef.current?.pause()
      track?.style.setProperty('--film-layer-opacity', '0')
      track?.style.setProperty('--hud-opacity', '0')
      frameRef.current?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' })
    } else if (track && !reducedMotion) {
      const rect = track.getBoundingClientRect()
      const trackTop = window.scrollY + rect.top
      const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight)
      const targetY = trackTop + maxScroll * 0.96
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }

    if (triggerExplore) {
      pendingExploreRef.current = true
      const sendExplore = () => {
        if (!frameRef.current?.contentWindow) return
        frameRef.current.contentWindow.postMessage({ type: 'ameno:explore' }, window.location.origin)
      }
      if (handoffActive || reducedMotion) {
        sendExplore()
      } else {
        window.setTimeout(sendExplore, 420)
      }
    }
  }, [handoffActive, reducedMotion])

  useEffect(() => {
    const element = frameRef.current
    if (!element) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        element.contentWindow?.postMessage({ type: 'ameno:experience-hidden' }, window.location.origin)
      }
    })
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== element.contentWindow) return
      if (event.data?.type === 'ameno:view-state') {
        setOverview(event.data.overview === true)
      }
    }
    window.addEventListener('message', receive)
    observer.observe(element)
    return () => {
      observer.disconnect()
      window.removeEventListener('message', receive)
    }
  }, [])

  useEffect(() => {
    const track = trackRef.current
    const video = videoRef.current
    if (!track || !video) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQuery = window.matchMedia('(max-width: 768px)')
    const portraitQuery = window.matchMedia('(orientation: portrait)')

    let isReduced = motionQuery.matches
    let isPortrait = portraitQuery.matches
    let isTrackVisible = true
    let rafId = 0
    let targetRawP = 0
    let targetFilmP = 0
    let smoothFilmP = 0
    let pendingTime: number | null = null
    let prevIntro = true
    let prevHandoff = false
    let prevAtStart = true
    let prevChapter = 0

    const applyReducedState = (reduced: boolean) => {
      isReduced = reduced
      setReducedMotion(reduced)
      if (reduced) {
        setIframeActive(true)
        setHandoffActive(true)
        setIntroVisible(true)
        track.style.setProperty('--film-layer-opacity', '0')
        track.style.setProperty('--hud-opacity', '0')
        track.style.setProperty('--intro-opacity', '1')
        track.style.setProperty('--intro-shift', '0px')
      }
    }

    let videoInitialized = false
    const ensureVideoLoaded = () => {
      if (videoInitialized || isReduced || portraitHandoffRef.current) return
      videoInitialized = true
      const desiredSrc = mobileQuery.matches ? MOBILE_SCRUB_SRC : DESKTOP_SCRUB_SRC
      if (!video.getAttribute('src')) {
        video.src = desiredSrc
        video.loop = isPortrait
        video.load()
        if (isPortrait && isTrackVisible) {
          video.play().catch(() => {})
        }
      }
    }

    const commitSeek = (timeSec: number) => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return
      const clamped = Math.max(0, Math.min(video.duration - 0.02, timeSec))
      if (Math.abs(video.currentTime - clamped) < 0.008) return
      if (video.seeking) {
        pendingTime = clamped
        return
      }
      pendingTime = null
      try {
        video.currentTime = clamped
      } catch {
        // Ignore transient decoder state errors prior to readiness
      }
    }

    const onSeeked = () => {
      if (pendingTime !== null) {
        const next = pendingTime
        pendingTime = null
        commitSeek(next)
      }
    }

    const computeChapter = (filmP: number) => {
      const sec = filmP * 18.467
      if (sec < 3.59) return 0
      if (sec < 6.86) return 1
      if (sec < 14.39) return 2
      return 3
    }

    const onTimeUpdate = () => {
      if (!isPortrait || isReduced || portraitHandoffRef.current) return
      if (!Number.isFinite(video.duration) || video.duration <= 0) return
      const progress = Math.max(0, Math.min(1, video.currentTime / video.duration))
      track.style.setProperty('--film-progress', progress.toFixed(4))
      const nextChap = computeChapter(progress)
      if (nextChap !== prevChapter) {
        prevChapter = nextChap
        setChapterIdx(nextChap)
      }
    }

    const measureScroll = () => {
      const rect = track.getBoundingClientRect()
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight)
      const scrolled = Math.max(0, Math.min(maxScroll, -rect.top))
      targetRawP = scrolled / maxScroll
      targetFilmP = Math.min(1, Math.max(0, targetRawP / 0.88))
    }

    const renderTick = () => {
      rafId = 0
      if (isReduced || isPortrait) return

      const delta = targetFilmP - smoothFilmP
      if (Math.abs(delta) > 0.0004) {
        smoothFilmP += delta * 0.24
        rafId = window.requestAnimationFrame(renderTick)
      } else {
        smoothFilmP = targetFilmP
      }

      if (Number.isFinite(video.duration) && video.duration > 0) {
        commitSeek(smoothFilmP * video.duration)
      }

      const introOp = Math.max(0, Math.min(1, 1 - targetRawP / 0.095))
      const introShift = -Math.min(1, targetRawP / 0.12) * 18
      const filmOp = targetRawP <= 0.875 ? 1 : Math.max(0, 1 - (targetRawP - 0.875) / 0.055)
      const hudOp = targetRawP >= 0.855 ? Math.max(0, 1 - (targetRawP - 0.855) / 0.05) : 1

      track.style.setProperty('--film-progress', smoothFilmP.toFixed(4))
      track.style.setProperty('--intro-opacity', introOp.toFixed(3))
      track.style.setProperty('--intro-shift', `${introShift.toFixed(1)}px`)
      track.style.setProperty('--film-layer-opacity', filmOp.toFixed(3))
      track.style.setProperty('--hud-opacity', hudOp.toFixed(3))

      const nextIntro = targetRawP < 0.095
      if (nextIntro !== prevIntro) {
        prevIntro = nextIntro
        setIntroVisible(nextIntro)
      }

      if (targetRawP >= 0.35) {
        setIframeActive(true)
      }

      const nextHandoff = targetRawP >= 0.905
      if (nextHandoff !== prevHandoff) {
        prevHandoff = nextHandoff
        setHandoffActive(nextHandoff)
        if (nextHandoff) setIframeActive(true)
        if (!nextHandoff) {
          frameRef.current?.contentWindow?.postMessage({ type: 'ameno:experience-hidden' }, window.location.origin)
        }
      }

      const nextAtStart = targetRawP < 0.045
      if (nextAtStart !== prevAtStart) {
        prevAtStart = nextAtStart
        setAtStart(nextAtStart)
      }

      const nextChap = computeChapter(smoothFilmP)
      if (nextChap !== prevChapter) {
        prevChapter = nextChap
        setChapterIdx(nextChap)
      }
    }

    const scheduleUpdate = () => {
      if (isReduced) return
      if (isPortrait) {
        if (window.scrollY > 4 && isTrackVisible) ensureVideoLoaded()
        return
      }
      measureScroll()
      if (targetRawP > 0.002) {
        ensureVideoLoaded()
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderTick)
      }
    }

    const onFirstIntent = () => {
      if (isPortrait) return
      ensureVideoLoaded()
    }

    const onLoadedMetadata = () => {
      setVideoReady(true)
      if (isPortrait) {
        video.loop = true
        if (isTrackVisible && !portraitHandoffRef.current) {
          video.play().catch(() => {})
        }
        return
      }
      measureScroll()
      smoothFilmP = targetFilmP
      commitSeek(Math.max(0.001, smoothFilmP * video.duration))
      scheduleUpdate()
    }

    const onMotionChange = (e: MediaQueryListEvent) => {
      applyReducedState(e.matches)
      if (!e.matches) scheduleUpdate()
    }

    const onPortraitChange = (e: MediaQueryListEvent) => {
      isPortrait = e.matches
      if (isPortrait) {
        video.loop = true
        if (!portraitHandoffRef.current) {
          track.style.setProperty('--film-layer-opacity', '1')
          track.style.setProperty('--hud-opacity', '1')
          track.style.setProperty('--intro-opacity', '1')
          track.style.setProperty('--intro-shift', '0px')
          if (videoInitialized && isTrackVisible) {
            video.play().catch(() => {})
          }
        }
      } else {
        portraitHandoffRef.current = false
        video.loop = false
        video.pause()
        scheduleUpdate()
      }
    }

    const trackObserver = new IntersectionObserver(
      ([entry]) => {
        isTrackVisible = entry.isIntersecting
        if (!isPortrait || !videoInitialized || portraitHandoffRef.current) return
        if (isTrackVisible) {
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { threshold: 0.05 }
    )
    trackObserver.observe(video)

    video.addEventListener('seeked', onSeeked)
    video.addEventListener('loadedmetadata', onLoadedMetadata)
    video.addEventListener('timeupdate', onTimeUpdate)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('wheel', onFirstIntent, { passive: true, once: true })
    window.addEventListener('touchstart', onFirstIntent, { passive: true, once: true })
    window.addEventListener('pointerdown', onFirstIntent, { passive: true, once: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    motionQuery.addEventListener('change', onMotionChange)
    portraitQuery.addEventListener('change', onPortraitChange)

    const initFrame = window.requestAnimationFrame(() => {
      applyReducedState(motionQuery.matches)
      if (!motionQuery.matches && !isPortrait) {
        measureScroll()
        if (targetRawP > 0.002) ensureVideoLoaded()
        smoothFilmP = targetFilmP
        renderTick()
      }
    })

    return () => {
      window.cancelAnimationFrame(initFrame)
      if (rafId) window.cancelAnimationFrame(rafId)
      trackObserver.disconnect()
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('loadedmetadata', onLoadedMetadata)
      video.removeEventListener('timeupdate', onTimeUpdate)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('wheel', onFirstIntent)
      window.removeEventListener('touchstart', onFirstIntent)
      window.removeEventListener('pointerdown', onFirstIntent)
      window.removeEventListener('resize', scheduleUpdate)
      motionQuery.removeEventListener('change', onMotionChange)
      portraitQuery.removeEventListener('change', onPortraitChange)
    }
  }, [])

  const showIntro = reducedMotion ? overview : introVisible
  const currentChapter = CHAPTERS[chapterIdx] ?? CHAPTERS[0]

  return (
    <section
      ref={trackRef}
      className={styles.scrollTrack}
      data-reduced-motion={reducedMotion}
      aria-label="Explore a cabine Bom Jesus"
    >
      <div className={styles.stickyViewport}>
        <Link href="/portfolio/sala-rafael-dayane" className={styles.room}>
          <picture>
            <source media="(orientation: landscape)" srcSet={EMPTY_IMAGE} />
            <source type="image/avif" srcSet={`${ROOM_SRC}.avif`} />
            <img
              src={`${ROOM_SRC}.webp`}
              alt="Sala de estar com painel de nogueira, marcenaria verde sálvia e cortinas claras"
              width={960}
              height={720}
              fetchPriority="high"
            />
          </picture>
          <span>Sala integrada · projeto em 3D <i aria-hidden="true">→</i></span>
        </Link>

        <div className={styles.stageContainer}>
          <iframe
            ref={frameRef}
            className={styles.frame}
            data-interactive={handoffActive || reducedMotion}
            src={iframeActive ? CABIN_IFRAME_SRC : undefined}
            onLoad={handleIframeLoad}
            title="Cabine Bom Jesus — ambientes, materiais e iluminação"
            loading="lazy"
            allow="fullscreen"
            allowFullScreen
          />

          {!reducedMotion && (
            <div
              className={styles.filmLayer}
              data-handoff={handoffActive}
              aria-hidden="true"
            >
              <picture>
                <source
                  media="(max-width: 768px)"
                  type="image/avif"
                  srcSet={START_POSTER_MOBILE_AVIF_SRC}
                />
                <source
                  media="(max-width: 768px)"
                  type="image/webp"
                  srcSet={START_POSTER_MOBILE_SRC}
                />
                <source type="image/avif" srcSet={START_POSTER_AVIF_SRC} />
                <img
                  src={START_POSTER_SRC}
                  alt=""
                  width={1280}
                  height={720}
                  fetchPriority="high"
                  decoding="sync"
                  className={styles.posterImage}
                />
              </picture>
              <video
                ref={videoRef}
                className={styles.scrollVideo}
                data-ready={videoReady}
                muted
                playsInline
                preload="none"
              />
              <div className={styles.filmVignette} />
            </div>
          )}

          {!reducedMotion && (
            <div
              className={styles.scrollHud}
              data-hidden={handoffActive}
            >
              <div className={styles.chapterMeta} aria-live="off">
                <span className={styles.chapterStep}>{currentChapter.step}</span>
                <strong className={styles.chapterTitle}>{currentChapter.title}</strong>
              </div>

              <div className={styles.hudRight}>
                {atStart && (
                  <span className={styles.scrollPrompt}>
                    <i className={styles.scrollDot} aria-hidden="true" />
                    Role para percorrer a cabine ↓
                  </span>
                )}
                <button
                  type="button"
                  className={styles.skipInteractiveBtn}
                  data-at-start={atStart}
                  onClick={() => jumpToInteractive(false)}
                >
                  <span className={styles.landscapeLabel}>Ir para cabine interativa ↓</span>
                  <span className={styles.portraitLabel}>Abrir em 3D</span>
                </button>
              </div>

              <div className={styles.progressTrack} aria-hidden="true">
                <div className={styles.progressFill} />
              </div>
            </div>
          )}
        </div>

        <section
          className={styles.introduction}
          data-visible={showIntro}
          aria-labelledby="studio-title"
        >
          <p className={styles.kicker}>Ameno Studio · Recife, Brasil</p>
          <h1 id="studio-title">
            Arquitetura e interiores <em className="font-editorial">sob medida.</em>
          </h1>
          <p className={styles.caption}>
            Casas, apartamentos e espaços comerciais que você vê em 3D antes da obra. Também criamos imagens para incorporadoras e plugins para 3ds Max.
          </p>
          <div className={styles.actions}>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary">
              Solicitar projeto <span aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              className={`ameno-button ameno-button--secondary ${styles.landscapeOnly}`}
              onClick={() => jumpToInteractive(true)}
            >
              Explore a cabine <span aria-hidden="true">↗</span>
            </button>
            <Link href="/portfolio#arquitetura" className="ameno-button ameno-button--secondary">
              Portfólio <span aria-hidden="true">→</span>
            </Link>
            <Link href="/plugins" className="ameno-button ameno-button--secondary">
              Plugins <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </div>
    </section>
  )
}
