
import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import { AnimatePresence, motion } from 'motion/react'

import FanSplash from './FanSplash.jsx'
import App from './App.jsx'
import './index.css'

function Portfolio() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <AnimatePresence mode="wait">
      {showSplash ? (
        <FanSplash
          key="splash"
          onComplete={() => setShowSplash(false)}
        />
      ) : (
        <motion.div
          key="portfolio"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <App />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <Portfolio />
)
