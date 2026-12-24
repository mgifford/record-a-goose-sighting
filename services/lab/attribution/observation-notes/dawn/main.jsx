import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import ObservationList from '../../shared/ObservationList.jsx'

function ObservationNotes () {
  useEffect(() => {
    document.documentElement.dataset.testReady = 'true'
  }, [])

  return <ObservationList />
}

createRoot(document.getElementById('app')).render(<ObservationNotes />)
