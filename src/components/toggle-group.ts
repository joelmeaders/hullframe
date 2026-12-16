import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { recoverFocus } from '../internal/floating';
export interface ToggleOption {
  value: string;
  label: string;
  disabled?: boolean;
}
/** Named set of independent or exclusive toggles.
 * @fires {CustomEvent<{values:string[]}>} t-change - Selected identifiers.
 */
export class TToggleGroup extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    label: {},
    multiple: { type: Boolean },
    disabled: { type: Boolean },
    options: { attribute: false },
    values: { attribute: false },
  };
  label = 'Modes';
  options: ToggleOption[] = [];
  values: string[] = [];
  multiple = false;
  disabled = false;
  private prior?: HTMLButtonElement;
  protected willUpdate() {
    this.prior = this.shadowRoot?.querySelector<HTMLButtonElement>('button:focus') ?? undefined;
    const valid = new Set(this.options.map((o) => o.value));
    const selected = [...new Set(this.values.filter((v) => valid.has(v)))];
    if (!this.multiple) selected.splice(1);
    if (selected.length !== this.values.length) this.values = selected;
  }
  protected updated() {
    if (this.prior && (!this.prior.isConnected || this.prior.disabled))
      recoverFocus(
        this.prior,
        this.renderRoot.querySelector('button:enabled') ??
          this.renderRoot.querySelector('fieldset'),
      );
  }
  render() {
    const pressed = new Set(this.values);
    return html`<fieldset tabindex="-1">
      <legend>${this.label}</legend>
      <div class="row">
        ${
          this.options.length
            ? repeat(
                this.options,
                (o) => o.value,
                (o) =>
                  html`<button
                    aria-pressed=${String(pressed.has(o.value))}
                    ?disabled=${this.disabled || o.disabled}
                    @click=${() => {
                      this.values = pressed.has(o.value)
                        ? this.values.filter((v) => v !== o.value)
                        : this.multiple
                          ? [...this.values, o.value]
                          : [o.value];
                      this.emit('t-change', { values: this.values });
                    }}
                  >
                    <span aria-hidden="true">${pressed.has(o.value) ? '✓ ' : ''}</span>${o.label}
                  </button>`,
              )
            : 'No options'
        }
      </div>
    </fieldset>`;
  }
}
if (!customElements.get('t-toggle-group')) customElements.define('t-toggle-group', TToggleGroup);
declare global {
  interface HTMLElementTagNameMap {
    't-toggle-group': TToggleGroup;
  }
}
