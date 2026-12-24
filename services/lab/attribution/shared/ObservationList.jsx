// Revision: observation-list-shared/1
//
// A reusable editable list for the observation-notes forms. This revision
// builds each row key from the note value as well as the item identifier.
import React, { useState } from 'react'

export const STARTER_ITEMS = [
  { id: 'heron', label: 'Grey heron', note: 'Standing on the north bank.' },
  { id: 'mallard', label: 'Mallard', note: 'Two beside the reeds.' },
  { id: 'coot', label: 'Coot', note: 'One near the jetty.' }
]

export default function ObservationList () {
  const [items, setItems] = useState(STARTER_ITEMS)

  function updateNote (id, note) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, note } : item))
  }

  function removeItem (id) {
    setItems((current) => current.filter((item) => item.id !== id))
  }

  return (
    <div>
      <h2 id="observation-heading" tabIndex="-1">Current observations</h2>
      {items.map((item) => (
        <div className="observation-row" key={`${item.id}-${item.note}`}>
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
