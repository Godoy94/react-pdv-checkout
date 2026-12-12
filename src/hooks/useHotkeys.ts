import { useEffect, useRef } from 'react'

export type HotkeyMap = Partial<Record<string, (event: KeyboardEvent) => void>>

/**
 * Registra atalhos globais de teclado (ex.: F2, F4, Escape).
 * Teclas de função sempre têm o comportamento padrão do navegador bloqueado.
 */
export function useHotkeys(map: HotkeyMap, enabled = true) {
  const ref = useRef(map)
  useEffect(() => {
    ref.current = map
  })

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      const handler = ref.current[event.key]
      if (!handler) return
      if (/^F\d{1,2}$/.test(event.key)) event.preventDefault()
      handler(event)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled])
}
