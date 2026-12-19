import { Component, lazy, Suspense, useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { AdminAuthProvider } from './lib/adminAuth'
import { useAdminAuth } from './lib/adminAuthContext'
import Home from './pages/Home'

const About = lazy(() => import('./pages/About'))
const Admin = lazy(() => import('./pages/Admin'))
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const Catalogue = lazy(() => import('./pages/Catalogue'))
const Contact = lazy(() => import('./pages/Contact'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('UI error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="px-5 py-16 text-center sm:px-10">
          <h1 className="text-xl font-bold text-gray-900">Something went wrong</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
            The page could not be loaded. Please refresh and try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex items-center justify-center rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Reload page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function AdminGate() {
  const { user, loading } = useAdminAuth()
  const location = useLocation()

  if (loading) {
    return <div className="px-5 py-16 text-sm text-gray-500 sm:px-10">Checking sign-in...</div>
  }

  if (!user) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return <Outlet />
}

function App() {
  return (
    <AdminAuthProvider>
      <div className="flex min-h-screen flex-col bg-gradient-to-br from-white via-white to-red-100">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
          <ScrollToTop />
          <Navbar />
          <div className="flex-1">
            <ErrorBoundary>
              <Suspense
                fallback={<div className="px-5 py-16 text-sm text-gray-500 sm:px-10">Loading...</div>}
              >
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Catalogue />} />
                  <Route path="/iphone" element={<Catalogue routeBrand="apple" />} />
                  <Route path="/samsung" element={<Catalogue routeBrand="samsung" />} />
                  <Route path="/oneplus" element={<Catalogue routeBrand="oneplus" />} />
                  <Route path="/android" element={<Catalogue category="android" />} />
                  <Route path="/laptop" element={<Catalogue category="laptop" />} />
                  <Route path="/accessories" element={<Catalogue category="accessories" />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route element={<AdminGate />}>
                    <Route path="/admin" element={<Admin />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </div>
          <Footer />
        </div>
      </div>
    </AdminAuthProvider>
  )
}

export default App
