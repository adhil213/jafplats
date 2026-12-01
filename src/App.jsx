import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import IPhone from './pages/IPhone'

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-white via-white to-purple-100 shadow-xl">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/iphone" element={<IPhone />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
