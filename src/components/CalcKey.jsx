import { motion } from 'framer-motion'
import { classNames } from '../utils/format'

// A single calculator key with neon styling and variants.
const VARIANTS = {
  num: 'neon-btn text-lg',
  op: 'neon-btn neon-btn-op text-lg font-semibold',
  fn: 'neon-btn text-sm',
  accent: 'neon-btn neon-btn-accent text-lg font-semibold',
  danger: 'neon-btn text-lg text-rose-400',
}

export default function CalcKey({ label, sub, variant = 'num', onPress, sound, wide, className }) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 500, damping: 22 }}
      onClick={() => { sound?.(variant === 'op' ? 'op' : 'tap'); onPress?.() }}
      className={classNames(
        VARIANTS[variant] || VARIANTS.num,
        'h-14 sm:h-16 flex flex-col items-center justify-center leading-none',
        wide && 'col-span-2',
        className,
      )}
    >
      <span>{label}</span>
      {sub && <span className="text-[10px] opacity-60 mt-0.5">{sub}</span>}
    </motion.button>
  )
}
