import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import LoadingFallback from './components/LoadingFallback'

const Design1 = lazy(() => import('./pages/Landing'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<LoadingFallback />}>
      <Design1 />
    </Suspense>
  </StrictMode>,
)
