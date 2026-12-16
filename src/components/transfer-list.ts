import { html } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
export interface TransferItem {
  id: string;
  label: string;
  disabled?: boolean;
}
/** Select and move entries between two lists.
 * @fires {CustomEvent<{values:string[]}>} t-change - Selected IDs.
 */
export class TTransferList extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    items: { attribute: false },
    values: { attribute: false },
    marked: { state: true },
    message: { state: true },
  };
  items: TransferItem[] = [];
  values: string[] = [];
  private marked = new Set<string>();
  private message = '';
  private move(items: TransferItem[], selected: boolean) {
    const ids = new Set(items.filter((i) => !i.disabled && this.marked.has(i.id)).map((i) => i.id));
    if (!ids.size) return;
    this.values = selected ? this.values.filter((id) => !ids.has(id)) : [...this.values, ...ids];
    this.marked = new Set([...this.marked].filter((id) => !ids.has(id)));
    this.message = `${ids.size} moved to ${selected ? 'available' : 'selected'}.`;
    this.emit('t-change', { values: this.values });
  }
  render() {
    const chosen = new Set(this.values);
    return html`<div class="columns">
        ${[false, true].map((selected) => {
          const items = this.items.filter((i) => chosen.has(i.id) === selected);
          return html`<fieldset class="stack">
            <legend>${selected ? 'Selected' : 'Available'} · ${items.length}</legend>
            ${repeat(
              items,
              (i) => i.id,
              (i) =>
                html`<label class="row"
                  ><input
                    type="checkbox"
                    .checked=${this.marked.has(i.id)}
                    ?disabled=${i.disabled}
                    @change=${() => {
                      const marked = new Set(this.marked);
                      if (marked.has(i.id)) marked.delete(i.id);
                      else marked.add(i.id);
                      this.marked = marked;
                    }}
                  />${i.label}</label
                >`,
            )}
            <button
              aria-disabled=${String(!items.some((i) => !i.disabled && this.marked.has(i.id)))}
              @click=${() => this.move(items, selected)}
            >
              ${selected ? 'Remove selected' : 'Add selected'}
            </button>
          </fieldset>`;
        })}
      </div>
      <span role="status">${this.message}</span>`;
  }
}
if (!customElements.get('t-transfer-list')) customElements.define('t-transfer-list', TTransferList);
declare global {
  interface HTMLElementTagNameMap {
    't-transfer-list': TTransferList;
  }
}
