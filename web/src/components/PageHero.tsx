import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = { eyebrow?: string; title: string; text?: string; crumb?: string; image?: string; children?: ReactNode }

export default function PageHero({ eyebrow, title, text, crumb, image, children }: Props) {
  return (
    <section className={`page-hero ${image ? 'page-hero--photo' : ''}`}>
      <div className="container">
        {image && <img className="page-hero__img" src={image} alt="" />}
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>{crumb ?? eyebrow ?? title}</span>
        </nav>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {children}
      </div>
    </section>
  )
}
