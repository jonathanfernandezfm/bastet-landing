import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import { lazy, Suspense } from 'react'

const Design1 = lazy(() => import('./pages/Design1'))
const Design2 = lazy(() => import('./pages/Design2'))
const Design3 = lazy(() => import('./pages/Design3'))
const Design4 = lazy(() => import('./pages/Design4'))
const Design5 = lazy(() => import('./pages/Design5'))

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-obsidian-950">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-gold-400 font-display text-lg tracking-widest">BASTET FIGURES</p>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/1" element={<Design1 />} />
          <Route path="/2" element={<Design2 />} />
          <Route path="/3" element={<Design3 />} />
          <Route path="/4" element={<Design4 />} />
          <Route path="/5" element={<Design5 />} />
          <Route path="*" element={<Navigate to="/1" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
)
