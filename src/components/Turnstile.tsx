"use client"

import { useEffect, useRef, useCallback } from "react"

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string
        callback: (token: string) => void
        "expired-callback"?: () => void
        theme?: "light" | "dark" | "auto"
      }) => string
      reset: (widgetId: string) => void
      remove: (widgetId: string) => void
    }
  }
}

interface TurnstileProps {
  onToken: (token: string | undefined) => void
  theme?: "light" | "dark" | "auto"
}

export default function Turnstile({ onToken, theme = "light" }: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | undefined>(undefined)

  const onTokenCallback = useCallback(
    (token: string) => onToken(token),
    [onToken]
  )

  const onExpiredCallback = useCallback(
    () => onToken(undefined),
    [onToken]
  )

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return

    const scriptId = "cf-turnstile-script"

    function render() {
      if (!containerRef.current || !window.turnstile) return
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: SITE_KEY!,
        callback: onTokenCallback,
        "expired-callback": onExpiredCallback,
        theme,
      })
    }

    if (document.getElementById(scriptId)) {
      render()
      return
    }

    const script = document.createElement("script")
    script.id = scriptId
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js"
    script.async = true
    script.defer = true
    script.onload = render
    document.head.appendChild(script)

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current)
      }
    }
  }, [onTokenCallback, onExpiredCallback, theme])

  if (!SITE_KEY) return null

  return <div ref={containerRef} className="flex justify-center" />
}
