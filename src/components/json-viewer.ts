import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
import './copy-button';
import { repeat } from 'lit/directives/repeat.js';
import { recoverFocus } from '../internal/floating';
import type { PropertyValues } from 'lit';

interface NodeRow {
  path: string;
  key: string;
  value: unknown;
  depth: number;
  size?: number;
  keys?: string[];
}

function* nodes(data: unknown, expanded: Set<string>, query: string) {
  // Keep a cursor for each open branch instead of allocating paths for all siblings.
  const stack: {
    path: string;
    object: Record<string, unknown>;
    keys?: string[];
    index: number;
    size: number;
  }[] = [];
  let row: NodeRow = { path: '$', key: '$', value: data, depth: 0 };
  while (true) {
    const { path, value } = row;
    if (value !== null && typeof value === 'object') {
      const keys = Array.isArray(value) ? undefined : Object.keys(value);
      row.size = Array.isArray(value) ? value.length : keys!.length;
      if (row.size && (query || expanded.has(path)))
        stack.push({
          path,
          object: value as Record<string, unknown>,
          keys,
          index: 0,
          size: row.size,
        });
    }
    if (!query || path.toLowerCase().includes(query)) {
      row.keys = stack
        .slice(0, row.depth)
        .map((parent) => parent.keys?.[parent.index - 1] ?? String(parent.index - 1));
      yield row;
    }
    while (stack.length && stack.at(-1)!.index === stack.at(-1)!.size) stack.pop();
    const parent = stack.at(-1);
    if (!parent) return;
    const key = parent.keys?.[parent.index] ?? String(parent.index);
    parent.index++;
    const suffix = !parent.keys
      ? '[' + key + ']'
      : /^[a-zA-Z_$][\w$]*$/.test(key)
        ? '.' + key
        : '[' + JSON.stringify(key) + ']';
    row = { key, path: parent.path + suffix, value: parent.object[key], depth: stack.length };
  }
}

/** Explore JSON data and copy an unambiguous path to a selected property. */
export class TJsonViewer extends HullframeElement {
  static properties = {
    data: { attribute: false },
    query: { state: true },
    selected: { state: true },
    limit: { state: true },
  };
  /** Supply a JSON value. Replace it to refresh the tree. */
  data: unknown = null;
  private query = '';
  private selected = '$';
  private selectedKeys: string[] = [];
  private expanded = new Set(['$']);
  private limit = 100;
  static styles = [
    ...terminalStyles,
    css`
      input {
        flex: 1 1 12rem;
      }
      .node {
        padding-block: 2px;
      }
      .node > button {
        min-height: 30px;
        min-width: 30px;
        border: 0;
        text-align: start;
        padding: 3px;
      }
      .node > button[aria-pressed='true'] {
        text-decoration: underline;
      }
      code {
        color: var(--t-success);
      }
    `,
  ];
  protected willUpdate(changed: PropertyValues<this>) {
    if (!changed.has('data')) return;
    let item = this.data;
    for (const key of this.selectedKeys) {
      if (!item || typeof item !== 'object' || !Object.hasOwn(item, key)) {
        this.selected = '$';
        this.selectedKeys = [];
        return;
      }
      item = (item as Record<string, unknown>)[key];
    }
  }
  protected update(changed: PropertyValues<this>) {
    const focused = this.shadowRoot?.activeElement as HTMLElement | null;
    const label = focused?.getAttribute('aria-label');
    super.update(changed);
    if (focused?.localName === 'button' && !this.shadowRoot?.activeElement) {
      const next = Array.from(
        this.shadowRoot!.querySelectorAll<HTMLButtonElement>('.node button'),
      ).find((button) => button.getAttribute('aria-label') === label);
      recoverFocus(focused, next ?? this.shadowRoot!.querySelector('.panel'));
    }
  }
  private toggle(path: string) {
    if (!this.expanded.delete(path)) this.expanded.add(path);
    this.requestUpdate();
  }
  render() {
    const query = this.query.trim().toLowerCase();
    const rows: NodeRow[] = [];
    for (const row of nodes(this.data, this.expanded, query)) {
      rows.push(row);
      if (rows.length > this.limit) break;
    }
    const more = rows.length > this.limit;
    if (more) rows.pop();
    return html`<div class="row">
        <input
          type="search"
          placeholder="Search paths"
          aria-label="Search paths"
          @input=${(e: Event) => {
            this.query = (e.target as HTMLInputElement).value;
            this.limit = 100;
          }}
        />
        <t-copy-button label="Copy path" .value=${this.selected}></t-copy-button>
      </div>
      <small role="status">Selected ${this.selected}</small>
      <div class="panel" tabindex="0" role="region" aria-label="JSON data">
        ${
          rows.length
            ? repeat(
                rows,
                (row) => row.path,
                ({ path, key, value, depth, size, keys }) =>
                  html`<div
                    class="node"
                    style=${'padding-left:' + Math.min(6, query ? 0 : depth) + 'em'}
                  >
                    ${size && !query ? html`<button type="button" aria-expanded=${this.expanded.has(path)} aria-label=${'Toggle ' + path} @click=${() => this.toggle(path)}>${this.expanded.has(path) ? '-' : '+'}</button>` : ''}
                    <button
                      type="button"
                      aria-pressed=${path === this.selected}
                      aria-label=${'Select ' + path}
                      @click=${() => {
                        this.selected = path;
                        this.selectedKeys = keys!;
                      }}
                    >
                      ${query ? path : JSON.stringify(key).slice(1, -1) || '""'}
                    </button>
                    <code
                      >${size !== undefined ? (Array.isArray(value) ? 'Array' : 'Object') + ' (' + size + ')' : JSON.stringify(value)}</code
                    >
                  </div>`,
              )
            : 'No matching paths'
        }
        ${more ? html`<button type="button" @click=${() => (this.limit += 100)}>Show more</button>` : ''}
      </div>`;
  }
}
if (!customElements.get('t-json-viewer')) customElements.define('t-json-viewer', TJsonViewer);
declare global {
  interface HTMLElementTagNameMap {
    't-json-viewer': TJsonViewer;
  }
}
