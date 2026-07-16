import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './context/SettingsContext'
import { HistoryProvider } from './context/HistoryContext'
import ParticleBackground from './components/ParticleBackground'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import StandardCalculator from './pages/StandardCalculator'
import ScientificCalculator from './pages/ScientificCalculator'
import ProgrammerCalculator from './pages/ProgrammerCalculator'
import FinancialCalculator from './pages/FinancialCalculator'
import UnitConverter from './pages/UnitConverter'
import GraphingCalculator from './pages/GraphingCalculator'
import AISmartCalculator from './pages/AISmartCalculator'
import History from './pages/History'
import Settings from './pages/Settings'
import { NAV } from './utils/nav'

const META = {
  standard: { title: 'Standard Calculator', subtitle: 'Everyday arithmetic with keyboard support' },
  scientific: { title: 'Scientific Calculator', subtitle: 'Trigonometry, logarithms, hyperbolic functions' },
  programmer: { title: 'Programmer Calculator', subtitle: 'Base conversions and bitwise operations' },
  financial: { title: 'Financial Calculator', subtitle: 'EMI, interest, GST, discount and currency' },
  converter: { title: 'Unit Converter', subtitle: 'Length, weight, temperature, area, speed, volume, time' },
  graphing: { title: 'Graphing Calculator', subtitle: 'Plot functions with zoom and pan' },
  ai: { title: 'AI Smart Calculator', subtitle: 'Natural-language math, finance and conversions' },
  history: { title: 'History', subtitle: 'Search, pin, favorite and export your calculations' },
  settings: { title: 'Settings', subtitle: 'Theme, accent, sound, voice and preferences' },
}

const PAGES = {
  standard: StandardCalculator,
  scientific: ScientificCalculator,
  programmer: ProgrammerCalculator,
  financial: FinancialCalculator,
  converter: UnitConverter,
  graphing: GraphingCalculator,
  ai: AISmartCalculator,
  history: History,
  settings: Settings,
}

function Shell() {
  const [active, setActive] = useState('standard')
  const [menuOpen, setMenuOpen] = useState(false)
  const Page = PAGES[active]
  const meta = META[active]

  const navigate = (id) => {
    setActive(id)
    setMenuOpen(false)
  }

  return (
    <div className="min-h-screen flex">
      <ParticleBackground />
      <Sidebar active={active} onNavigate={navigate} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar title={meta.title} subtitle={meta.subtitle} onMenu={() => setMenuOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <Page />
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="px-6 py-4 text-center text-xs opacity-50">
          Nexus Calc · Advanced Smart Calculator · {NAV.length} tools in one suite
        </footer>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <HistoryProvider>
          <Shell />
        </HistoryProvider>
      </SettingsProvider>
    </ThemeProvider>
  )
}
