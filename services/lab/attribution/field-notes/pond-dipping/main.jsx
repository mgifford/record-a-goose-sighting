import React, { useEffect, useId } from 'react'
import { createRoot } from 'react-dom/client'

function NoteSearch () {
  const id = useId()
  const hintId = `${id}-hint`

  useEffect(() => {
    document.documentElement.dataset.testReady = 'true'
  }, [])

  return (
    <form>
      <label htmlFor={id}>Search existing notes</label>
      <p className="record-hint" id={hintId}>Search by species or pond.</p>
      <input id={id} name="note-search" type="search" aria-describedby={hintId} />
    </form>
  )
}

createRoot(document.getElementById('app')).render(<NoteSearch />)
