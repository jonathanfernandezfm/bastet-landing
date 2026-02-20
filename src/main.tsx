import { lazy, Suspense } from 'react'
import { ViteReactSSG } from 'vite-react-ssg/single-page'
import './index.css'
import LoadingFallback from './components/LoadingFallback'

const Design1 = lazy(() => import('./pages/Landing'))

export const createRoot = ViteReactSSG(
  <Suspense fallback={<LoadingFallback />}>
    <Design1 />
  </Suspense>
)
