import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Privacy from './pages/Privacy'
import Quote from './pages/Quote'
import ServiceDetail from './pages/ServiceDetail'
import Services from './pages/Services'
import CoveragePage from './pages/CoveragePage'

// Admin is a separate chunk: public visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'))
const MovingCharges = lazy(() => import('./pages/MovingCharges'))

export default function App() {
  return (
    <Routes>
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<div className="adm-loading">Loading admin…</div>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="moving-charges-mumbai" element={<Suspense fallback={<p className="container">Loading moving charges…</p>}><MovingCharges /></Suspense>} />
        <Route path="services/:slug" element={<ServiceDetail />} />
        <Route path="get-quote" element={<Quote />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="locations/:slug?" element={<CoveragePage />} />
        <Route path="routes/:slug?" element={<CoveragePage />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
