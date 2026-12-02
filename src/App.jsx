import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'

const Admin = lazy(() => import('./pages/Admin'))
const Catalogue = lazy(() => import('./pages/Catalogue'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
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
            <Route path="/products" element={<Catalogue />} />
            <Route path="/iphone" element={<Catalogue routeBrand="apple" />} />
            <Route path="/samsung" element={<Catalogue routeBrand="samsung" />} />
            <Route path="/oneplus" element={<Catalogue routeBrand="oneplus" />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  )
}

export default App
