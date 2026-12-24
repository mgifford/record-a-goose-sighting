// Revision: observation-list-fixed/1
//
// The corrected revision keeps item identity stable and moves focus to the
// next logical control after an item is removed.
import React, { useEffect, useRef, useState } from 'react'

import { STARTER_ITEMS } from './ObservationList.jsx'

export default function ObservationListFixed () {
  const [items, setItems] = useState(STARTER_ITEMS)
  const pendingFocus = useRef(null)

  useEffect(() => {
    if (!pendingFocus.current) return
    const target = document.getElementById(pendingFocus.current)
    pendingFocus.current = null
    if (target) target.focus()
  }, [items])

  function updateNote (id, note) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, note } : item))
  }

  function removeItem (id) {
    const index = items.findIndex((item) => item.id === id)
    const remaining = items.filter((item) => item.id !== id)
    const next = remaining[Math.min(index, remaining.length - 1)]
    pendingFocus.current = next ? `remove-${next.id}` : 'observation-heading'
    setItems(remaining)
  }

  return (
    <div>
      <h2 id="observation-heading" tabIndex="-1">Current observations</h2>
      {items.map((item) => (
        <div className="observation-row" key={item.id}>
          <label htmlFor={`note-${item.id}`}>Note for {item.label}</label>
          <input
            id={`note-${item.id}`}
            name={`note-${item.id}`}
            type="text"
            value={item.note}
            onChange={(event) => updateNote(item.id, event.target.value)}
          />
          <button type="button" id={`remove-${item.id}`} onClick={() => removeItem(item.id)}>
            Remove {item.label}
          </button>
        </div>
      ))}
    </div>
  )
}
