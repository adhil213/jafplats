import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'

const IPhone = lazy(() => import('./pages/IPhone'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function usePrefetchRoutes() {
  useEffect(() => {
    const load = () => {
      import('./pages/IPhone')
      import('./pages/ProductDetail')
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(load, 1500)
    return () => clearTimeout(timer)
  }, [])
}

function App() {
  usePrefetchRoutes()
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-white to-purple-100">
      <div className="mx-auto w-full max-w-7xl">
        <ScrollToTop />
        <Navbar />
        <Suspense
          fallback={<div className="px-5 py-16 text-sm text-gray-500 sm:px-10">Loading...</div>}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/iphone" element={<IPhone />} />
            <Route path="/iphone/:code" element={<ProductDetail />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  )
}

export default App
