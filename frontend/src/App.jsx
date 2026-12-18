
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'

import Home from './pages/Home'
import Interview from './pages/Interview'
import History from './pages/History'
import Report from './pages/Report'

import './App.css'

function App() {
  return (
    <div className="app">
      <Navbar />

      <main className="page-container">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/interview/:id" element={<Interview />} />

          <Route path="/history" element={<History />} />

          <Route path="/report/:id" element={<Report />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
