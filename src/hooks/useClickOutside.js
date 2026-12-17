import { useEffect, useRef } from 'react'

export function useClickOutside(handler, active = true) {
  const ref = useRef(null)

  useEffect(() => {
    if (!active) return undefined
    function onPointerDown(event) {
      if (ref.current && !ref.current.contains(event.target)) handler(event)
    }
    function onKey(event) {
      if (event.key === 'Escape') handler(event)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [handler, active])

  return ref
}
