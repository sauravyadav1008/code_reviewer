import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Review from './pages/Review'
import GitHubCallback from './pages/GitHubCallback'

function App() {
  return (
    <div className="min-h-screen">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/review/:reviewId" element={<Review />} />
        <Route path="/auth/callback" element={<GitHubCallback />} />
      </Routes>
    </div>
  )
}

export default App
