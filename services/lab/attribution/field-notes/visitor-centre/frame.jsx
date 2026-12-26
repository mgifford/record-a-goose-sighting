import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import RecordField from '../../shared/RecordField.jsx'

function FieldNotes () {
  useEffect(() => {
    document.documentElement.dataset.testReady = 'true'
  }, [])

  return (
    <form>
      <RecordField
        label="Species"
        hint="Use the common name for the bird you saw."
        name="species"
      />
      <RecordField
        label="Location"
        hint="Name the part of the visitor centre grounds where it was seen."
        name="location"
      />
    </form>
  )
}

createRoot(document.getElementById('app')).render(<FieldNotes />)
