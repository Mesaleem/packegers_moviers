import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'

type Props = {
  lat: number
  lng: number
  /** Shown when hovering (or tapping) the pin, e.g. the company name. */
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

/** OpenStreetMap map (no API key) with a red pin that shows `label` on hover. */
export default function OfficeMap({ lat, lng, label, className }: Props) {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current, { scrollWheelZoom: false }).setView([lat, lng], 16)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    // textContent, not HTML: the label comes from admin settings.
    const tip = document.createElement('strong')
    tip.textContent = label
    L.marker([lat, lng], { icon: redPin, title: label, alt: label })
      .addTo(map)
      .bindTooltip(tip, { direction: 'top', className: 'office-pin__tip' })

    return () => {
      map.remove()
    }
  }, [lat, lng, label])

  return <div ref={el} className={className} role="region" aria-label={`Map showing ${label}`} />
}
