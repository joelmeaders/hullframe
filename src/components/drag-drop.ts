import { html, css, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { HullframeElement } from '../internal/base';
import { recoverFocus } from '../internal/floating';
import { productivityStyles } from '../internal/productivity';
export interface DragItem {
  id: string;
  label: string;
}
/** Reorder an application list by dragging a handle or using the move controls.
 * @csspart handle - Pointer grip.
 * @fires {CustomEvent<{id:string;from:number;to:number;items:DragItem[]}>} t-change - Reordered items and zero-based positions.
 */
export class TDragDrop extends HullframeElement {
  static properties = {
    items: { attribute: false },
    label: {},
    disabled: { type: Boolean },
    target: { state: true },
    message: { state: true },
  };
  label = 'Order';
  items: DragItem[] = [];
  disabled = false;
  private target = -1;
  private message = '';
  private drag?: { pointer: number; index: number };
  static styles = [
    ...productivityStyles,
    css`
      ol {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      li {
        padding: 6px;
        border: 1px solid var(--t-border);
      }
      [part='handle'] {
        padding: 8px;
        min-width: 32px;
        touch-action: none;
        user-select: none;
        cursor: grab;
        color: var(--t-accent);
        text-align: center;
      }
      .destination {
        outline: 2px dashed var(--t-focus);
        outline-offset: -2px;
      }
      strong {
        flex: 1 1 8rem;
      }
    `,
  ];
  protected willUpdate(changed: PropertyValues) {
    if (changed.has('items') || this.disabled) this.cancel();
  }
  disconnectedCallback() {
    this.cancel();
    super.disconnectedCallback();
  }
  private cancel() {
    this.drag = undefined;
    this.target = -1;
  }
  private track(e: PointerEvent) {
    if (e.pointerId !== this.drag?.pointer) return;
    const rows = this.renderRoot.querySelectorAll('li');
    this.target = Array.from(rows).findIndex((row) => {
      const r = row.getBoundingClientRect();
      return (
        e.clientY >= r.top && e.clientY <= r.bottom && e.clientX >= r.left && e.clientX <= r.right
      );
    });
  }
  private async move(from: number, to: number) {
    if (this.disabled || to < 0 || to >= this.items.length || from === to) return;
    const focused = this.shadowRoot?.activeElement as HTMLButtonElement | null;
    const items = this.items.slice();
    const [item] = items.splice(from, 1);
    items.splice(to, 0, item);
    this.items = items;
    this.message = `${item.label} moved to ${to + 1} of ${items.length}.`;
    this.emit('t-change', { id: item.id, from, to, items });
    await this.updateComplete;
    if (focused)
      recoverFocus(
        focused,
        focused.disabled ? focused.closest('li')?.querySelector('button:enabled') : focused,
      );
  }
  render() {
    return html`<fieldset>
      <legend>${this.label}</legend>
      <ol class="stack">
        ${repeat(
          this.items,
          (i) => i.id,
          (item, i) =>
            html`<li class=${this.target === i ? 'row destination' : 'row'}>
              <span
                part="handle"
                aria-hidden="true"
                @pointerdown=${(e: PointerEvent) => {
                  if (this.disabled || this.drag || e.button !== 0) return;
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  this.drag = { pointer: e.pointerId, index: i };
                }}
                @pointermove=${this.track}
                @lostpointercapture=${this.cancel}
                @pointercancel=${this.cancel}
                @pointerup=${(e: PointerEvent) => {
                  if (this.drag?.pointer !== e.pointerId) return;
                  this.track(e);
                  this.move(this.drag.index, this.target);
                  this.cancel();
                }}
                >⠿</span
              >
              <strong>${i + 1}. ${item.label}</strong>
              <button
                aria-label=${'Move ' + item.label + ' up'}
                ?disabled=${this.disabled || !i}
                @click=${() => this.move(i, i - 1)}
              >
                Up
              </button>
              <button
                aria-label=${'Move ' + item.label + ' down'}
                ?disabled=${this.disabled || i === this.items.length - 1}
                @click=${() => this.move(i, i + 1)}
              >
                Down
              </button>
            </li>`,
        )}
      </ol>
      ${this.items.length ? '' : 'No items'}
      <div role="status">${this.message}</div>
    </fieldset>`;
  }
}
if (!customElements.get('t-drag-drop')) customElements.define('t-drag-drop', TDragDrop);
declare global {
  interface HTMLElementTagNameMap {
    't-drag-drop': TDragDrop;
  }
}
