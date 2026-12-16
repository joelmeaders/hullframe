import { html, css, nothing, type PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { repeat } from 'lit/directives/repeat.js';
export interface DataColumn {
  key: string;
  label: string;
  editable?: boolean;
}
export interface DataRow {
  id: string;
  [key: string]: string | number;
}
/** Page, sort, group and edit tabular data. One column can stay pinned.
 * @fires {CustomEvent<{id:string;key:string;value:string|number}>} t-edit - Committed cell value.
 */
export class TDataGrid extends HullframeElement {
  static properties = {
    columns: { attribute: false },
    rows: { attribute: false },
    label: {},
    sort: { state: true },
    descending: { state: true },
    group: { state: true },
    pin: { state: true },
    widths: { state: true },
    page: { state: true },
  };
  label = 'Records';
  columns: DataColumn[] = [];
  /** Supply unique string IDs. Assign a new array after external changes. */
  rows: DataRow[] = [];
  private sort = '';
  private descending = false;
  private group = '';
  private pin = '';
  private widths: Record<string, number> = {};
  private page = 0;
  static styles = [
    ...productivityStyles,
    css`
      table {
        border-collapse: separate;
        border-spacing: 0;
        table-layout: fixed;
      }
      th,
      td {
        padding: 6px;
        border-bottom: 1px solid var(--t-border);
        text-align: start;
        vertical-align: top;
      }
      input {
        width: 100%;
      }
      :host {
        container-type: inline-size;
      }
      .panel {
        padding: 0;
        scroll-padding: 8px;
      }
      @container (min-width:36rem) {
        .panel:has(.pinned) {
          scroll-padding-inline-start: var(--pin-width);
        }
        .pinned {
          position: sticky;
          inset-inline-start: 0;
          background: var(--t-surface);
          z-index: 1;
        }
      }
    `,
  ];
  private edit(row: DataRow, key: string, event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.reportValidity()) {
      input.value = String(row[key]);
      return;
    }
    const value = typeof row[key] === 'number' ? input.valueAsNumber : input.value;
    this.rows = this.rows.map((r) => (r === row ? { ...r, [key]: value } : r));
    this.emit('t-edit', { id: row.id, key, value });
  }
  private cell(row: DataRow, column: DataColumn) {
    const { key, label } = column;
    const value = row[key];
    if (!column.editable || key === 'id') return value;
    const numeric = typeof value === 'number';
    return html`<input
      aria-label=${label + ' ' + row.id}
      type=${numeric ? 'number' : 'text'}
      ?required=${numeric}
      step=${numeric ? 'any' : nothing}
      .value=${String(value ?? '')}
      @change=${(e: Event) => this.edit(row, key, e)}
    />`;
  }
  private ordered: DataRow[] = [];
  protected willUpdate(changed: PropertyValues) {
    if (!['rows', 'sort', 'descending', 'group'].some((key) => changed.has(key))) return;
    const collator = new Intl.Collator(undefined, { numeric: true });
    const compare = (a: DataRow, b: DataRow, key: string) =>
      !key
        ? 0
        : typeof a[key] === 'number' && typeof b[key] === 'number'
          ? Number(a[key]) - Number(b[key])
          : collator.compare(String(a[key]), String(b[key]));
    this.ordered =
      this.sort || this.group
        ? this.rows
            .slice()
            .sort(
              (a, b) =>
                compare(a, b, this.group) || compare(a, b, this.sort) * (this.descending ? -1 : 1),
            )
        : this.rows;
  }
  render() {
    const columns = this.columns
      .slice()
      .sort((a, b) => Number(b.key === this.pin) - Number(a.key === this.pin));
    const width = (c: DataColumn) => (Object.hasOwn(this.widths, c.key) ? this.widths[c.key] : 180);
    const pages = Math.max(1, Math.ceil(this.rows.length / 25));
    const page = Math.min(this.page, pages - 1);
    const visible = this.ordered.slice(page * 25, page * 25 + 25);
    return html`<div class="row">
        ${(['group', 'pin'] as const).map(
          (key) =>
            html`<label
              >${key === 'group' ? 'Group by' : 'Pin column'}<select
                @change=${(e: Event) => {
                  this[key] = (e.target as HTMLSelectElement).value;
                  this.page = 0;
                }}
              >
                <option value="">None</option>
                ${this.columns.map((c) => html`<option value=${c.key} .selected=${this[key] === c.key}>${c.label}</option>`)}
              </select></label
            >`,
        )}
        <span role="status">${this.rows.length} rows · Page ${page + 1} of ${pages}</span>
        ${
          pages > 1
            ? html`<button
                  aria-disabled=${String(!page)}
                  @click=${() => (this.page = Math.max(0, page - 1))}
                >
                  Previous
                </button>
                <button
                  aria-disabled=${String(page === pages - 1)}
                  @click=${() => (this.page = Math.min(pages - 1, page + 1))}
                >
                  Next
                </button>`
            : nothing
        }
      </div>
      ${
        visible.length && columns.length
          ? html`<div
              class="panel"
              role="region"
              aria-label=${this.label}
              tabindex="0"
              style="--pin-width:${this.pin ? width(columns[0]) + 6 : 8}px"
            >
              <table
                aria-label=${this.label}
                style="width:${columns.reduce((s, c) => s + width(c), 0)}px"
              >
                <thead>
                  <tr>
                    ${repeat(
                      columns,
                      (c) => c.key,
                      (c) =>
                        html`<th
                          scope="col"
                          class=${this.pin === c.key ? 'pinned' : ''}
                          style="width:${width(c)}px"
                          aria-sort=${this.sort === c.key ? (this.descending ? 'descending' : 'ascending') : nothing}
                        >
                          <button
                            @click=${() => {
                              this.descending = this.sort === c.key && !this.descending;
                              this.sort = c.key;
                              this.page = 0;
                            }}
                          >
                            ${c.label} ${this.sort === c.key ? (this.descending ? '↓' : '↑') : ''}
                          </button>
                          <input
                            type="range"
                            min="128"
                            max="360"
                            step="4"
                            aria-label=${'Width of ' + c.label}
                            .value=${String(width(c))}
                            @input=${(e: Event) => (this.widths = { ...this.widths, [c.key]: (e.target as HTMLInputElement).valueAsNumber })}
                          />
                        </th>`,
                    )}
                  </tr>
                </thead>
                <tbody>
                  ${repeat(
                    visible,
                    (row) => row.id,
                    (row, i) =>
                      html` ${
                          this.group && (!i || visible[i - 1][this.group] !== row[this.group])
                            ? html`<tr>
                                <th colspan=${columns.length}>${row[this.group]}</th>
                              </tr>`
                            : nothing
                        }
                        <tr>
                          ${repeat(
                            columns,
                            (c) => c.key,
                            (c) =>
                              html`<td class=${this.pin === c.key ? 'pinned' : ''}>
                                ${this.cell(row, c)}
                              </td>`,
                          )}
                        </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : 'No records'
      }`;
  }
}
if (!customElements.get('t-data-grid')) customElements.define('t-data-grid', TDataGrid);
declare global {
  interface HTMLElementTagNameMap {
    't-data-grid': TDataGrid;
  }
}
