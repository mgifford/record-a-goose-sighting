import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import ObservationListFixed from '../../shared/ObservationListFixed.jsx'

function ObservationNotes () {
  useEffect(() => {
    document.documentElement.dataset.testReady = 'true'
  }, [])

  return <ObservationListFixed />
}

createRoot(document.getElementById('app')).render(<ObservationNotes />)
