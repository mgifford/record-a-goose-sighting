import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import RecordFieldFixed from '../../shared/RecordFieldFixed.jsx'

function FieldNotes () {
  useEffect(() => {
    document.documentElement.dataset.testReady = 'true'
  }, [])

  return (
    <form>
      <RecordFieldFixed
        label="Species"
        hint="Use the common name for the bird you saw."
        name="species"
      />
      <RecordFieldFixed
        label="Location"
        hint="Name the part of the quarry where it was seen."
        name="location"
      />
    </form>
  )
}

createRoot(document.getElementById('app')).render(<FieldNotes />)
