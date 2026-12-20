import { photo } from '../lib/images'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = { eyebrow?: string; title: string; text?: string; crumb?: string; image?: string; service?: boolean; parent?: 'locations' | 'routes'; children?: ReactNode }

export default function PageHero({ eyebrow, title, text, crumb, image, children, service = false, parent }: Props) {
  return (
    <section className={`page-hero ${image ? 'page-hero--photo' : ''}`}>
      <div className="container">
        <div>
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            {service && <><Link to="/services">Services</Link><span>/</span></>}
            {parent && <><Link to={'/' + parent}>{parent === 'routes' ? 'Intercity routes' : 'Service areas'}</Link><span>/</span></>}
            <span>{crumb ?? eyebrow ?? title}</span>
          </nav>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {text && <p>{text}</p>}
          {children}
        </div>
        {image && <img className="page-hero__img" {...photo(image, '(max-width: 960px) 92vw, 42vw')} fetchPriority="high" alt="" />}
      </div>
    </section>
  )
}
