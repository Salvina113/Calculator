import { motion } from 'framer-motion'
import { classNames } from '../utils/format'

export default function GlassCard({ children, className, glow, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={classNames('glass p-5', glow && 'shadow-neon', className)}
      {...props}
    >
      {children}
    </motion.div>
  )
}
