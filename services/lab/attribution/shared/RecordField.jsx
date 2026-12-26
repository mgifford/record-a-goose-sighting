// Revision: record-field-shared/1
//
// A reusable field for the field-notes forms. This revision keeps one pair of
// identifier references for every instance.
import React from 'react'

export default function RecordField ({ label, hint, name }) {
  return (
    <div className="record-field">
      <label htmlFor="record-field">{label}</label>
      <p className="record-hint" id="record-hint">{hint}</p>
      <input id="record-field" name={name} type="text" aria-describedby="record-hint" />
    </div>
  )
}
