import { html, css, nothing } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
/** Window a large list of text entries. Select a row to read its full text.
 * @fires {CustomEvent<{index:number;value:string}>} t-select - Selected zero-based row and text.
 */
export class TVirtualList extends HullframeElement {
  static properties = {
    items: { attribute: false },
    label: {},
    start: { state: true },
    selected: { state: true },
  };
  items: string[] = [];
  label = 'Items';
  private start = 0;
  private selected = -1;
  static styles = [
    ...productivityStyles,
    css`
      .viewport {
        --row-size: 4.5em;
        height: calc(6 * var(--row-size));
        overflow: auto;
        border: 1px solid var(--t-control-border);
        position: relative;
        overflow-anchor: none;
      }
      .entry {
        display: block;
        width: 100%;
        height: var(--row-size);
        overflow: hidden;
        text-align: start;
        padding: 0.5em;
        cursor: pointer;
      }
      [aria-selected='true'] {
        background: var(--t-accent);
        color: var(--t-bg);
        outline: 2px solid currentColor;
        outline-offset: -4px;
      }
      .viewport:focus-visible {
        outline-offset: -3px;
      }
    `,
  ];
  private select(index: number) {
    this.selected = index;
    this.emit('t-select', { index, value: this.items[index] });
  }
  private navigate(event: KeyboardEvent) {
    const last = this.items.length - 1;
    if (last < 0) return;
    const next = new Map([
      ['ArrowDown', this.selected + 1],
      ['ArrowUp', this.selected - 1],
      ['Home', 0],
      ['End', last],
      ['PageUp', this.selected - 6],
      ['PageDown', this.selected + 6],
    ]).get(event.key);
    if (next === undefined) return;
    event.preventDefault();
    this.jump(Math.max(0, Math.min(last, next)));
  }
  private jump(index: number) {
    const view = this.renderRoot.querySelector<HTMLElement>('.viewport');
    if (!view) return;
    const height = view.querySelector<HTMLElement>('.entry')!.getBoundingClientRect().height;
    if (index * height < view.scrollTop) view.scrollTop = index * height;
    else if ((index + 1) * height > view.scrollTop + view.clientHeight)
      view.scrollTop = (index + 1) * height - view.clientHeight;
    this.start = Math.max(0, index - 6);
    this.select(index);
  }
  render() {
    const total = this.items.length,
      start = Math.min(this.start, Math.max(0, total - 12));
    return html`<div class="row">
        <strong>${this.label} · ${total}</strong>
        <label
          >Go to row<input
            type="number"
            min="1"
            max=${total}
            ?disabled=${!total}
            @change=${(e: Event) => {
              const input = e.target as HTMLInputElement;
              if (input.value && input.reportValidity()) this.jump(input.valueAsNumber - 1);
            }}
        /></label>
      </div>
      <div
        class="viewport"
        tabindex="0"
        role="listbox"
        @keydown=${this.navigate}
        aria-activedescendant=${this.selected >= start && this.selected < Math.min(total, start + 12) ? 'item-' + this.selected : nothing}
        aria-label=${this.label}
        @scroll=${(e: Event) => {
          const el = e.target as HTMLElement;
          const height = el.querySelector<HTMLElement>('.entry')?.getBoundingClientRect().height;
          if (height) this.start = Math.max(0, Math.floor(el.scrollTop / height) - 3);
        }}
      >
        <div
          style="height:calc(${total} * var(--row-size));padding-top:calc(${start} * var(--row-size))"
        >
          ${repeat(
            this.items.slice(start, start + 12),
            (_, i) => start + i,
            (value, i) =>
              html`<div
                role="option"
                id=${'item-' + (start + i)}
                aria-posinset=${start + i + 1}
                aria-setsize=${total}
                aria-selected=${String(this.selected === start + i)}
                class="entry"
                @click=${() => {
                  this.select(start + i);
                }}
              >
                ${start + i + 1}. ${value}
              </div>`,
          )}
        </div>
      </div>
      <div role="status">
        ${this.items[this.selected] ?? (total ? 'Select a row for full text.' : 'No items')}
      </div>`;
  }
}
if (!customElements.get('t-virtual-list')) customElements.define('t-virtual-list', TVirtualList);
declare global {
  interface HTMLElementTagNameMap {
    't-virtual-list': TVirtualList;
  }
}
