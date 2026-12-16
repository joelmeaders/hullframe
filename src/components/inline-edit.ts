import { html } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { recoverFocus } from '../internal/floating';
/** Edit a text value in place. Save commits the draft and Escape cancels it.
 * @fires {CustomEvent<{value:string}>} t-save - Saved value.
 * @fires {CustomEvent<null>} t-cancel - Draft discarded.
 */
export class TInlineEdit extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    label: {},
    value: {},
    disabled: { type: Boolean },
    required: { type: Boolean },
    editing: { state: true },
  };
  label = 'Name';
  value = '';
  required = false;
  disabled = false;
  private editing = false;
  protected willUpdate() {
    if (this.disabled) this.editing = false;
  }
  private async switchMode(mode: 'edit' | 'save' | 'cancel', event: Event) {
    event.preventDefault();
    const origin = this.shadowRoot?.activeElement as HTMLElement;
    this.editing = mode === 'edit';
    if (mode === 'save') {
      this.value = this.renderRoot.querySelector('input')!.value;
      this.emit('t-save', { value: this.value });
    } else if (mode === 'cancel') this.emit('t-cancel', null);
    await this.updateComplete;
    recoverFocus(origin, this.renderRoot.querySelector(this.editing ? 'input' : 'button'));
  }
  render() {
    return this.editing
      ? html`<form
          class="row"
          @submit=${(e: Event) => this.switchMode('save', e)}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Escape' && !e.isComposing) {
              e.stopPropagation();
              this.switchMode('cancel', e);
            }
          }}
        >
          <label>${this.label}<input .value=${this.value} ?required=${this.required} /></label>
          <button>Save</button
          ><button type="button" @click=${(e: Event) => this.switchMode('cancel', e)}>
            Cancel
          </button>
        </form>`
      : html`<button ?disabled=${this.disabled} @click=${(e: Event) => this.switchMode('edit', e)}>
          Edit ${this.label} · ${this.value || 'Empty'}
        </button>`;
  }
}
if (!customElements.get('t-inline-edit')) customElements.define('t-inline-edit', TInlineEdit);
declare global {
  interface HTMLElementTagNameMap {
    't-inline-edit': TInlineEdit;
  }
}
