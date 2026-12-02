import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import { useStore } from './store'
import Home from './pages/Home'
import About from './pages/About'
import Features from './pages/Features'
import Tracking from './pages/Tracking'
import Dashboard from './pages/Dashboard'
import Health from './pages/Health'
import LostFound from './pages/LostFound'
import Auth from './pages/Auth'

function Protected({ children }) {
  const { state } = useStore()
  const loc = useLocation()
  return state.user ? children : <Navigate to="/login" replace state={{ from: loc.pathname }} />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="features" element={<Features />} />
        <Route path="tracking" element={<Tracking />} />
        <Route path="dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="health" element={<Protected><Health /></Protected>} />
        <Route path="lost-found" element={<LostFound />} />
        <Route path="login" element={<Auth />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
