import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import IPhone from './pages/IPhone'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-white to-purple-100">
      <div className="mx-auto w-full max-w-7xl">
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
