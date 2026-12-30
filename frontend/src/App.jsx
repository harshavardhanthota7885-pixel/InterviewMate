
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Interview from './pages/Interview'
import History from './pages/History'
import Report from './pages/Report'
import Register from './pages/Register'
import Login from './pages/Login'
import Profile from './pages/Profile'
import ResumeInterview from './pages/ResumeInterview'
import NormalInterview from './pages/NormalInterview'

import './App.css'

function App() {
  return (
    <div className="app">
      <Navbar />

      <main className="page-container">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interview/:id"
            element={
              <ProtectedRoute>
                <Interview />
              </ProtectedRoute>
            }
          />

          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />

          <Route
            path="/report/:id"
            element={
              <ProtectedRoute>
                <Report />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                 <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/resume-interview"
           element={
              <ProtectedRoute>
                 <ResumeInterview />
              </ProtectedRoute>
            }
           />
           <Route
             path="/normal-interview"
             element={
               <ProtectedRoute>
                  <NormalInterview />
               </ProtectedRoute>
             }
           />

        </Routes>
      </main>
    </div>
  )
}

export default App

