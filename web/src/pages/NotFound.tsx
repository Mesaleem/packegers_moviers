import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="section">
      <div className="container container--narrow center">
        <h1>Page not found</h1>
        <p className="muted">Looks like this page moved without telling us.</p>
        <Link to="/" className="btn btn--primary">Back to home</Link>
      </div>
    </section>
  )
}
