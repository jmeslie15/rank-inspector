import { useEffect } from 'react'
import { useGameStore } from './state/gameStore'
import Header from './components/Shell/Header'
import Footer from './components/Shell/Footer'
import CaseFileScreen from './components/CaseFile/CaseFileScreen'
import RevealOverlay from './components/Reveal/RevealOverlay'
import ResultsCard from './components/Results/ResultsCard'

export default function App() {
  const phase = useGameStore((s) => s.phase)
  const error = useGameStore((s) => s.error)
  const init = useGameStore((s) => s.init)

  useEffect(() => {
    init()
  }, [init])

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4">
        {phase === 'loading' && (
          <div className="text-dim font-display text-center pt-24 animate-pulse">
            OPENING CASE FILE…
          </div>
        )}
        {phase === 'error' && (
          <div className="text-center pt-24">
            <p className="font-display text-blood text-lg">NO CASE FILE TODAY</p>
            <p className="text-dim mt-2 text-sm">{error}</p>
          </div>
        )}
        {(phase === 'guessing' || phase === 'reveal') && <CaseFileScreen />}
        {phase === 'reveal' && <RevealOverlay />}
        {phase === 'results' && <ResultsCard />}
      </main>
      <Footer />
    </div>
  )
}
