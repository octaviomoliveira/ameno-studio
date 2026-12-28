'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { newAddress } from '@/lib/old-addresses'

export default function OldAddresses() {
  const router = useRouter()

  useEffect(() => {
    const follow = () => {
      const target = newAddress(window.location.hash)
      if (target) router.replace(target)
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [router])

  return null
}
