import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
import { repeat } from 'lit/directives/repeat.js';
import type { PropertyValues } from 'lit';
export interface LogEntry {
  id: string;
  time: string;
  level: string;
  message: string;
}
/** Filter a chronological stream. Pause keeps the displayed snapshot. */
export class TLogViewer extends HullframeElement {
  static properties = {
    label: {},
    entries: { attribute: false },
    follow: { type: Boolean },
    query: { state: true },
    level: { state: true },
    paused: { state: true },
    count: { state: true },
  };
  label = 'Logs';
  /** Oldest first. Supply unique IDs and replace the array when new entries arrive. */
  entries: LogEntry[] = [];
  follow = false;
  private query = '';
  private level = '';
  private paused?: LogEntry[];
  private count = 100;
  static styles = [
    ...terminalStyles,
    css`
      input[type='search'] {
        flex: 1 1 9rem;
      }
      label {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      input[type='checkbox'] {
        accent-color: var(--t-accent);
        margin: 0;
      }
      ol {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 4px 12px;
        padding: 5px 0;
        border-bottom: 1px solid var(--t-border);
      }
      li span {
        white-space: pre-wrap;
        flex: 1 1 12rem;
        min-width: 0;
      }
      strong {
        min-width: 5ch;
      }
      [data-level='ERROR'] {
        color: var(--t-danger);
      }
      [data-level='INFO'] {
        color: var(--t-success);
      }
    `,
  ];
  protected shouldUpdate(changed: PropertyValues<this>) {
    return !(this.paused && changed.size === 1 && changed.has('entries'));
  }
  protected updated() {
    if (this.follow && !this.paused) {
      const panel = this.renderRoot.querySelector<HTMLElement>('.panel')!;
      panel.scrollTop = panel.scrollHeight;
    }
  }
  render() {
    const source = this.paused ?? this.entries;
    const levels = new Set<string>();
    for (const row of source) levels.add(row.level);
    if (this.level) levels.add(this.level);
    const query = this.query.trim().toLowerCase();
    const shown: LogEntry[] = [];
    for (let i = source.length - 1; i >= 0 && shown.length <= this.count; i--) {
      const row = source[i];
      if (
        (!this.level || row.level === this.level) &&
        (!query || row.message.toLowerCase().includes(query))
      )
        shown.push(row);
    }
    const more = shown.length > this.count;
    if (more) shown.pop();
    return html`<div class="row">
        <input
          type="search"
          placeholder="Search logs"
          aria-label=${'Search ' + this.label}
          @input=${(e: Event) => {
            this.query = (e.target as HTMLInputElement).value;
            this.count = 100;
          }}
        />
        <select
          aria-label="Severity"
          @change=${(e: Event) => {
            this.level = (e.target as HTMLSelectElement).value;
            this.count = 100;
          }}
        >
          <option value="">All levels</option>
          ${Array.from(levels, (level) => html`<option .selected=${level === this.level} value=${level}>${level}</option>`)}
        </select>
        <button
          type="button"
          @click=${() => (this.paused = this.paused ? undefined : this.entries)}
        >
          ${this.paused ? 'Resume' : 'Pause'}
        </button>
        <label
          ><input
            type="checkbox"
            .checked=${this.follow}
            @change=${() => (this.follow = !this.follow)}
          />Follow</label
        >
      </div>
      <div class="panel" tabindex="0" role="region" aria-label=${this.label}>
        ${
          more
            ? html`<button
                type="button"
                @click=${() => {
                  this.shadowRoot?.querySelector<HTMLElement>('.panel')?.focus();
                  this.count += 100;
                  this.follow = false;
                }}
              >
                Older entries
              </button>`
            : ''
        }
        <ol>
          ${repeat(
            shown.reverse(),
            (r) => r.id,
            (r) =>
              html`<li>
                <small>${r.time}</small
                ><strong data-level=${r.level.toUpperCase()}>${r.level}</strong
                ><span>${r.message}</span>
              </li>`,
          )}
        </ol>
        ${shown.length ? '' : source.length ? 'No matching entries' : 'No entries'}
      </div>
      <small>${shown.length} shown ${this.paused ? ' / Paused' : ''}</small>`;
  }
}
if (!customElements.get('t-log-viewer')) customElements.define('t-log-viewer', TLogViewer);
declare global {
  interface HTMLElementTagNameMap {
    't-log-viewer': TLogViewer;
  }
}
