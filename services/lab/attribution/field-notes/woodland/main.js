class FieldNotesForm extends HTMLElement {
  connectedCallback () {
    if (this.shadowRoot) return

    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `
      <style>
        :host { display: block; }
        form { margin: 1rem 0 2rem; }
        .record-field { margin-bottom: 1.25rem; }
        label { display: block; font-weight: 600; margin-bottom: 0.25rem; }
        .record-hint { color: #3f4245; font-size: 0.9375rem; }
        input { font: inherit; max-width: 100%; padding: 0.4rem; border: 2px solid #0b0c0c; background: #fff; }
        input:focus-visible { outline: 3px solid #0b0c0c; outline-offset: 2px; background: #ffdd00; }
      </style>
      <form>
        <div class="record-field">
          <label for="record-field">Species</label>
          <p class="record-hint" id="record-hint">Use the common name for the bird you saw.</p>
          <input id="record-field" name="species" type="text" aria-describedby="record-hint">
        </div>
        <div class="record-field">
          <label for="record-field">Location</label>
          <p class="record-hint" id="record-hint">Name the part of the woodland where it was seen.</p>
          <input id="record-field" name="location" type="text" aria-describedby="record-hint">
        </div>
      </form>
    `
  }
}

if (!customElements.get('field-notes-form')) {
  customElements.define('field-notes-form', FieldNotesForm)
}

document.documentElement.dataset.testReady = 'true'
