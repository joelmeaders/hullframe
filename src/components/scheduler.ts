import { html, css } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { parseDate } from '../internal/date';
export interface ScheduleEntry {
  id: string;
  label: string;
  date: string;
  time?: string;
}
const day = 86400000;
const iso = (date: Date) => date.toISOString().slice(0, 10);
/** Browse dates and scheduled work in local calendar days.
 * @fires {CustomEvent<{date:string}>} t-date - Request a new entry on this day.
 * @fires {CustomEvent<{id:string}>} t-select - Open this entry.
 * @fires {CustomEvent<{date:string;view:string}>} t-change - Visible date or period changed.
 */
export class TScheduler extends HullframeElement {
  static properties = { date: {}, view: {}, entries: { attribute: false } };
  /** ISO calendar date. */
  date = new Date().toLocaleDateString('sv-SE');
  view: 'day' | 'week' | 'month' = 'week';
  entries: ScheduleEntry[] = [];
  static styles = [
    ...productivityStyles,
    css`
      .days {
        display: grid;
        gap: 4px;
        grid-template-columns: repeat(7, minmax(0, 1fr));
      }
      .day {
        display: grid;
        align-content: start;
        gap: 5px;
        min-width: 0;
      }
      .month .day:first-child {
        grid-column-start: var(--weekday);
      }
      .single {
        grid-template-columns: 1fr;
      }
      :host {
        container-type: inline-size;
      }
      @container (max-width:48rem) {
        .month .day:first-child {
          grid-column-start: auto;
        }
        .days {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];
  private show(date: string, view = this.view) {
    if (!parseDate(date)) return;
    this.date = date;
    this.view = view;
    this.emit('t-change', { date, view });
  }
  render() {
    const start = parseDate(this.date);
    if (!start)
      return html`<label
        >Choose a valid date<input
          type="date"
          @change=${(e: Event) => this.show((e.target as HTMLInputElement).value)}
      /></label>`;
    const month = this.view === 'month';
    if (month) start.setUTCDate(1);
    if (this.view === 'week') start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
    const end = new Date(start);
    end.setUTCMonth(start.getUTCMonth() + 1, 0);
    const count = month ? end.getUTCDate() : this.view === 'week' ? 7 : 1;
    const shift = (d: number) => {
      const date = new Date(start);
      if (month) date.setUTCMonth(date.getUTCMonth() + d);
      else date.setUTCDate(date.getUTCDate() + d * count);
      this.show(iso(date));
    };
    const byDay = new Map<string, ScheduleEntry[]>();
    for (const item of this.entries) {
      const group = byDay.get(item.date) ?? [];
      group.push(item);
      byDay.set(item.date, group);
    }
    const format = new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    return html`<div class="row">
        <button @click=${() => shift(-1)}>Previous</button>
        <label
          >Date<input
            type="date"
            .value=${this.date}
            @change=${(e: Event) => {
              const input = e.target as HTMLInputElement;
              this.show(input.value);
              input.value = this.date;
            }}
        /></label>
        <label
          >View<select
            @change=${(e: Event) => this.show(this.date, (e.target as HTMLSelectElement).value as TScheduler['view'])}
          >
            ${['day', 'week', 'month'].map((v) => html`<option .selected=${this.view === v}>${v}</option>`)}
          </select></label
        >
        <button @click=${() => shift(1)}>Next</button>
      </div>
      <strong role="status"
        >${iso(start)}${count > 1 ? ' – ' + iso(new Date(+start + (count - 1) * day)) : ''}</strong
      >
      <div
        class=${count === 1 ? 'days single' : month ? 'days month' : 'days'}
        style="--weekday:${((start.getUTCDay() + 6) % 7) + 1}"
      >
        ${Array.from({ length: count }, (_, i) => {
          const current = new Date(+start + i * day),
            date = iso(current);
          return html`<div class="day">
            <button
              aria-label=${format.format(current) + ' + Add on ' + date}
              @click=${() => this.emit('t-date', { date })}
            >
              ${format.format(current)} +
            </button>
            ${(byDay.get(date) ?? []).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? '')).map((item) => html`<button @click=${() => this.emit('t-select', { id: item.id })}>${item.time} ${item.label}</button>`)}
          </div>`;
        })}
      </div>`;
  }
}
if (!customElements.get('t-scheduler')) customElements.define('t-scheduler', TScheduler);
declare global {
  interface HTMLElementTagNameMap {
    't-scheduler': TScheduler;
  }
}
