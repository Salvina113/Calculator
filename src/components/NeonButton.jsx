import { motion } from 'framer-motion'
import { classNames } from '../utils/format'

const VARIANTS = {
  default: 'neon-btn',
  accent: 'neon-btn neon-btn-accent',
  op: 'neon-btn neon-btn-op',
  ghost: 'neon-btn bg-transparent',
}

export default function NeonButton({
  children,
  variant = 'default',
  className,
  onClick,
  sound,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      onClick={(e) => {
        if (disabled) return
        sound?.('tap')
        onClick?.(e)
      }}
      disabled={disabled}
      className={classNames(
        VARIANTS[variant] || VARIANTS.default,
        'px-4 py-2.5 text-sm',
        disabled && 'opacity-40 cursor-not-allowed',
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  )
}
