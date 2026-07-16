import { motion, AnimatePresence } from 'framer-motion'
import { classNames } from '../utils/format'

// Calculator display with expression + live preview.
export default function Display({ expression, preview, result, error, degree, mode, className }) {
  return (
    <div className={classNames('glass-soft px-5 py-4 rounded-2xl', className)}>
      <div className="flex items-center justify-between text-[11px] uppercase tracking-widest opacity-60 mb-2">
        <span>{mode}</span>
        <span>{degree ? 'DEG' : 'RAD'}</span>
      </div>
      <div className="font-mono text-right break-all min-h-[1.6em] text-lg sm:text-xl text-[rgb(var(--text-0))]">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={expression}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            className="block"
          >
            {expression || '0'}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="font-mono text-right mt-1 min-h-[1.4em]">
        {error ? (
          <span className="text-rose-400 text-sm">{error}</span>
        ) : (
          <span className="text-[rgb(var(--accent-soft))] text-base sm:text-lg font-semibold">
            {result !== null ? result : preview}
          </span>
        )}
      </div>
    </div>
  )
}
