import { useSettings } from '../lib/settings'
import Icon from './Icon'

/** Logo + name. Uses the logo uploaded in admin Settings, or a default mark. */
export default function Brand({ variant = 'dark', sub = 'Packers & Movers' }: { variant?: 'dark' | 'light'; sub?: string }) {
  const s = useSettings()
  return (
    <span className={`brand ${variant === 'light' ? 'brand--light' : ''}`}>
      {s.logo_url ? (
        <img src={s.logo_url} alt="" className="brand__logo" />
      ) : (
        <span className="brand__mark">
          <Icon name="box" size={22} />
        </span>
      )}
      <span className="brand__text">
        <strong>{s.short_name}</strong>
        <small>{sub}</small>
      </span>
    </span>
  )
}
