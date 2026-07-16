import { motion, AnimatePresence } from 'framer-motion'
import { Icon } from './Icons'
import { NAV } from '../utils/nav'
import { classNames } from '../utils/format'

export default function Sidebar({ active, onNavigate, open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={classNames(
          'fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen lg:h-[100dvh] w-64 shrink-0',
          'glass border-r border-y-0 border-l-0 rounded-none p-4 flex flex-col gap-1',
          'transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between px-2 py-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="grid place-items-center h-9 w-9 rounded-xl neon-btn-accent shadow-neon">
              <Icon.Bolt size={18} className="text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-display font-bold text-lg">Nexus<span className="text-accent">Calc</span></div>
              <div className="text-[10px] uppercase tracking-widest opacity-50">Smart Suite</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden neon-btn h-8 w-8 grid place-items-center rounded-lg">
            <Icon.Close size={16} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto -mx-1 px-1">
          {NAV.map((item) => {
            const I = Icon[item.icon]
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={classNames(
                  'relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive ? 'text-white' : 'hover:bg-[rgb(var(--accent)/0.08)]',
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl neon-btn-accent shadow-neon"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <I size={18} />
                  {item.label}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="px-3 py-3 text-[11px] opacity-50 border-t border-[rgb(var(--glass-border)/0.12)]">
          v1.0 · Built with React 19
        </div>
      </aside>
    </>
  )
}
