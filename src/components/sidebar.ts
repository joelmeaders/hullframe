import { css, html } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';
import './icon';
import { repeat } from 'lit/directives/repeat.js';
import { nothing } from 'lit';
import { recoverFocus } from '../internal/floating';

export interface SidebarItem {
  value: string;
  label: string;
  icon: string;
  badge?: string;
  disabled?: boolean;
  section?: string;
}
/**
 * Application navigation with collapsible sections and a compact icon rail.
 * @fires {CustomEvent<{value:string}>} t-select - A user chose a destination.
 * @fires {CustomEvent<{collapsed:boolean}>} t-toggle - The user changed the rail width.
 * @csspart toggle - Width control.
 * @csspart item - Destination button.
 */
export class TSidebar extends HullframeElement {
  static properties = {
    label: {},
    items: { attribute: false },
    value: {},
    collapsed: { type: Boolean, reflect: true },
  };
  label = 'Navigation';
  /** Use unique values. Items with the same section form a disclosure. */
  items: SidebarItem[] = [];
  value = '';
  collapsed = false;
  private previous?: HTMLElement;
  protected willUpdate() {
    this.previous = this.shadowRoot?.activeElement as HTMLElement | undefined;
  }
  protected updated() {
    const from = this.previous;
    if (!from) return;
    const target = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('button:enabled,summary'),
    ).find((el) => el.dataset.key === from.dataset.key && el.getClientRects().length);
    recoverFocus(from, target ?? this.renderRoot.querySelector('button'));
  }
  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        inline-size: 15rem;
        max-width: 100%;
        background: var(--t-surface);
        border-inline-end: 1px solid var(--t-border);
        overflow-wrap: anywhere;
      }
      :host([collapsed]) {
        inline-size: 3.75rem;
      }
      nav {
        padding: 6px;
      }
      button,
      summary {
        display: flex;
        width: 100%;
        gap: 10px;
        align-items: center;
        padding: 10px 12px;
        background: transparent;
        color: var(--t-text);
        border: 0;
        cursor: pointer;
        text-align: start;
        min-height: 36px;
      }
      summary,
      button:first-child[part='toggle'] {
        color: var(--t-muted);
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      summary::before {
        content: '+';
      }
      details[open] > summary::before {
        content: '−';
      }
      button:hover:enabled,
      summary:hover {
        background: var(--t-raised);
      }
      button[aria-current] {
        background: var(--t-raised);
        color: var(--t-accent);
        box-shadow: inset 3px 0 currentColor;
        font-weight: bold;
      }
      small {
        margin-inline-start: auto;
        color: var(--t-text);
        border: 1px solid var(--t-border);
        padding: 0 4px;
      }
      :host([collapsed]) button {
        justify-content: center;
      }
    `,
  ];
  private destination(item: SidebarItem) {
    const name = item.badge ? item.label + ' (' + item.badge + ')' : item.label;
    return html`<button
      type="button"
      part="item"
      data-key=${'item:' + item.value}
      aria-label=${name}
      title=${this.collapsed ? name : nothing}
      ?disabled=${item.disabled}
      aria-current=${item.value === this.value ? 'page' : nothing}
      @click=${() => {
        this.value = item.value;
        this.emit('t-select', { value: item.value });
      }}
    >
      <t-icon .name=${item.icon} size="18"></t-icon
      >${this.collapsed ? nothing : html`${item.label}${item.badge ? html`<small>${item.badge}</small>` : nothing}`}
    </button>`;
  }
  render() {
    const groups = new Map<string, SidebarItem[]>();
    for (const item of this.items) {
      const section = this.collapsed ? '' : (item.section ?? '');
      if (!groups.has(section)) groups.set(section, []);
      groups.get(section)!.push(item);
    }
    return html`<nav aria-label=${this.label}>
      <button
        type="button"
        part="toggle"
        data-key="toggle"
        aria-label=${this.collapsed ? 'Expand navigation' : 'Collapse navigation'}
        aria-expanded=${!this.collapsed}
        @click=${() => {
          this.collapsed = !this.collapsed;
          this.emit('t-toggle', { collapsed: this.collapsed });
        }}
      >
        <t-icon name="menu" size="18"></t-icon>${this.collapsed ? nothing : this.label}
      </button>
      ${repeat(
        groups,
        ([section]) => section,
        ([section, items]) => {
          const buttons = repeat(
            items,
            (item) => item.value,
            (item) => this.destination(item),
          );
          return section
            ? html`<details open>
                <summary data-key=${'section:' + section}>${section}</summary>
                ${buttons}
              </details>`
            : buttons;
        },
      )}
    </nav>`;
  }
}
if (!customElements.get('t-sidebar')) customElements.define('t-sidebar', TSidebar);
declare global {
  interface HTMLElementTagNameMap {
    't-sidebar': TSidebar;
  }
}
