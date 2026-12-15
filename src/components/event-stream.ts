import { html, css, type PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles, clamp } from '../internal/instrument';
import { repeat } from 'lit/directives/repeat.js';
export interface StreamEvent {
  id: string;
  time: string;
  level: string;
  message: string;
}
/** Filterable, timestamped activity in newest-first order. */
export class TEventStream extends HullframeElement {
  static properties = {
    label: {},
    events: { attribute: false },
    limit: { type: Number },
    query: { state: true },
    paused: { state: true },
  };
  label = 'Events';
  /** Newest first, with unique identifiers. */
  events: StreamEvent[] = [];
  /** Maximum visible rows. */
  limit = 50;
  private query = '';
  private paused?: StreamEvent[];
  static styles = [
    ...instrumentStyles,
    css`
      input {
        background: var(--t-bg);
        color: var(--t-text);
        padding: 7px;
        border: 1px solid var(--t-control-border);
      }
      input::placeholder {
        color: var(--t-muted);
        opacity: 1;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: flex;
        align-items: baseline;
        gap: 4px 12px;
        flex-wrap: wrap;
        padding: 8px 0;
        border-bottom: 1px solid var(--t-border);
      }
      li span {
        flex: 1 1 10rem;
        min-width: 0;
      }
    `,
  ];
  protected shouldUpdate(changed: PropertyValues<this>) {
    // New arrivals cannot change a paused view. Filters still apply to its snapshot.
    return !(this.paused && changed.size === 1 && changed.has('events'));
  }
  render() {
    const list = this.paused ?? this.events;
    const query = this.query.toLocaleLowerCase().trim();
    const shown: StreamEvent[] = [];
    const limit = Math.floor(clamp(this.limit, 1, 500));
    for (const item of list) {
      if (!query || (item.level + ' ' + item.message).toLocaleLowerCase().includes(query))
        shown.push(item);
      if (shown.length >= limit) break;
    }
    return html`<figure>
      <figcaption>
        ${this.label}
        <button type="button" @click=${() => (this.paused = this.paused ? undefined : this.events)}>
          ${this.paused ? 'Resume' : 'Pause'}
        </button>
      </figcaption>
      <div class="row">
        <input
          type="search"
          placeholder="Filter events"
          aria-label=${'Filter ' + this.label}
          @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)}
        /><small>${shown.length} shown</small>
      </div>
      <ul>
        ${repeat(
          shown,
          (event) => event.id,
          (event) =>
            html`<li>
              <small>${event.time}</small><strong>${event.level}</strong
              ><span>${event.message}</span>
            </li>`,
        )}
      </ul>
      ${shown.length ? '' : html`<p>${query ? 'No matching events' : 'No events'}</p>`}
    </figure>`;
  }
}
if (!customElements.get('t-event-stream')) customElements.define('t-event-stream', TEventStream);
declare global {
  interface HTMLElementTagNameMap {
    't-event-stream': TEventStream;
  }
}
