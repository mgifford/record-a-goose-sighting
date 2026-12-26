// Revision: record-field-fixed/1
//
// The corrected revision generates one identifier pair per field instance.
import React, { useId } from 'react'

export default function RecordFieldFixed ({ label, hint, name }) {
  const id = useId()
  const hintId = `${id}-hint`

  return (
    <div className="record-field">
      <label htmlFor={id}>{label}</label>
      <p className="record-hint" id={hintId}>{hint}</p>
      <input id={id} name={name} type="text" aria-describedby={hintId} />
    </div>
  )
}
