import { html } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
import { recoverFocus } from '../internal/floating';
export interface KanbanColumn {
  id: string;
  label: string;
}
export interface KanbanCard {
  id: string;
  label: string;
  column: string;
  description?: string;
}
/** Organize tasks and move them within or between columns.
 * @fires {CustomEvent<{cards:KanbanCard[];id:string}>} t-change - New order and moved card ID.
 * @fires {CustomEvent<{id:string}>} t-select - Card opened for inspection.
 */
export class TKanban extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    columns: { attribute: false },
    cards: { attribute: false },
    message: { state: true },
  };
  columns: KanbanColumn[] = [];
  /** Use unique card IDs and a column ID from columns. */
  cards: KanbanCard[] = [];
  private message = '';
  private async move(card: KanbanCard, column: string, offset: number, event: Event) {
    const from = event.currentTarget as HTMLElement;
    const items = this.cards.filter((c) => c.column === column);
    const position = offset ? items.indexOf(card) + offset : items.length;
    if (position < 0 || (position >= items.length && offset)) return;
    const cards = this.cards.filter((c) => c !== card);
    const peers = cards.filter((c) => c.column === column);
    cards.splice(peers[position] ? cards.indexOf(peers[position]) : cards.length, 0, {
      ...card,
      column,
    });
    this.cards = cards;
    this.message = `${card.label} moved to ${this.columns.find((c) => c.id === column)?.label}, position ${position + 1}.`;
    this.emit('t-change', { cards, id: card.id });
    await this.updateComplete;
    const target = Array.from(this.renderRoot.querySelectorAll<HTMLElement>('[data-card]')).find(
      (el) => el.dataset.card === card.id,
    );
    if (!from.isConnected || from.matches(':disabled')) recoverFocus(from, target);
  }
  render() {
    const lanes = new Map(this.columns.map((c) => [c.id, [] as KanbanCard[]]));
    for (const card of this.cards) lanes.get(card.column)?.push(card);
    return html`<div class="columns">
        ${repeat(
          this.columns,
          (c) => c.id,
          (column) => {
            const items = lanes.get(column.id)!;
            return html`<fieldset class="stack">
              <legend>${column.label} · ${items.length}</legend>
              ${
                items.length
                  ? repeat(
                      items,
                      (c) => c.id,
                      (card, i) =>
                        html`<div class="box stack">
                          <button
                            data-card=${card.id}
                            @click=${() => this.emit('t-select', { id: card.id })}
                          >
                            ${card.label}</button
                          >${card.description}
                          <label
                            >Move ${card.label}<select
                              @change=${(e: Event) => this.move(card, (e.target as HTMLSelectElement).value, 0, e)}
                            >
                              ${this.columns.map((c) => html`<option value=${c.id} .selected=${c.id === column.id}>${c.label}</option>`)}
                            </select></label
                          >
                          <div class="row">
                            ${[-1, 1].map(
                              (d) =>
                                html`<button
                                  aria-label=${`Move ${card.label} ${d < 0 ? 'up' : 'down'}`}
                                  ?disabled=${i + d < 0 || i + d >= items.length}
                                  @click=${(e: Event) => this.move(card, column.id, d, e)}
                                >
                                  ${d < 0 ? 'Up' : 'Down'}
                                </button>`,
                            )}
                          </div>
                        </div>`,
                    )
                  : 'No cards'
              }
            </fieldset>`;
          },
        )}
      </div>
      <span role="status">${this.message}</span>`;
  }
}
if (!customElements.get('t-kanban')) customElements.define('t-kanban', TKanban);
declare global {
  interface HTMLElementTagNameMap {
    't-kanban': TKanban;
  }
}
