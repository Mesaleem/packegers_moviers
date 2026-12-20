import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useEffectEvent, useRef } from 'react'

type Props = {
  pin: { lat: number; lng: number } | null
  onPick?: (lat: number, lng: number) => void
  label: string
  className?: string
}

// Red map pin drawn in SVG, so no marker image files are needed.
const redPin = L.divIcon({
  className: 'office-pin',
  html: `<svg width="34" height="46" viewBox="0 0 34 46" aria-hidden="true">
    <path d="M17 1C8.2 1 1 8.1 1 16.9 1 28.8 17 45 17 45s16-16.2 16-28.1C33 8.1 25.8 1 17 1z" fill="#e1251b" stroke="#8f140e" stroke-width="1.5"/>
    <circle cx="17" cy="17" r="6.5" fill="#fff"/>
  </svg>`,
  iconSize: [34, 46],
  iconAnchor: [17, 45],
  tooltipAnchor: [0, -42],
})

export default function OfficeMap({ pin, label, className, onPick }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const instance = useRef<L.Map | null>(null)
  const editable = !!onPick
  const pick = useEffectEvent((e: L.LeafletMouseEvent) => onPick?.(e.latlng.lat, e.latlng.lng))
  const lat = pin?.lat
  const lng = pin?.lng

  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current, { scrollWheelZoom: false, doubleClickZoom: !editable })
    instance.current = map
    if (editable) map.on('click', (e) => pick(e))
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    return () => {
      instance.current = null
      map.remove()
    }
  }, [editable])

  useEffect(() => {
    const map = instance.current
    if (!map) return
    if (lat === undefined || lng === undefined) {
      // Start the admin picker around Kurla without placing or saving a pin.
      map.setView([19.06, 72.89], 14)
      return
    }
    map.setView([lat, lng], Math.max(map.getZoom() || 0, 16), { animate: false })
    // textContent, not HTML: the label comes from admin settings.
    const tip = document.createElement('strong')
    tip.textContent = label
    const marker = L.marker([lat, lng], { icon: redPin, title: label, alt: label })
      .addTo(map)
      .bindTooltip(tip, { direction: 'top', permanent: true, opacity: 1, className: 'office-pin__tip' })

    return () => {
      marker.remove()
    }
  }, [lat, lng, label, editable])

  return <div ref={el} className={className} role="region" aria-label={editable ? 'Choose office location' : `Map showing ${label}`} />
}
