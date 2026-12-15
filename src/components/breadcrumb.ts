import { css, html } from 'lit';
import { baseStyles, HullframeElement } from '../internal/base';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}
/**
 * Native navigation links. The last item is current unless another item is marked current.
 * Complete labels wrap at narrow widths. Links have a minimum 24-by-24 CSS pixel target.
 *
 * @csspart nav - Navigation landmark.
 *
 * @csspart link - Navigation links.
 */
export class TBreadcrumb extends HullframeElement {
  static properties = {
    collapsible: { type: Boolean },
    expanded: { state: true },
    label: {},
    items: { attribute: false },
  };
  /** Navigation landmark name. */
  label = 'Breadcrumb';
  /** Hide intermediate ancestors until the user expands the path. */
  collapsible = false;
  private expanded = false;
  /** Ordered ancestors followed by the current page. Use trusted navigation URLs. */
  items: BreadcrumbItem[] = [];
  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      ol {
        display: flex;
        flex-wrap: wrap;
        gap: var(--t-space-2, 8px);
        padding: 0;
        margin: 0;
        list-style: none;
      }
      li {
        display: flex;
        min-width: 0;
        max-width: 100%;
        gap: var(--t-space-2, 8px);
        align-items: baseline;
        overflow-wrap: anywhere;
      }
      li > span:not(.separator) {
        min-width: 0;
      }
      button {
        background: var(--t-surface);
        color: var(--t-accent);
        border: 1px solid var(--t-control-border);
        min-width: 32px;
        min-height: 26px;
      }
      a {
        display: inline-flex;
        align-items: center;
        min-height: 24px;
        min-width: 24px;
        max-width: 100%;
        color: var(--t-accent);
        text-underline-offset: 3px;
      }
      [aria-current='page'] {
        color: var(--t-text);
      }
      .separator {
        flex: none;
        color: var(--t-muted);
      }
    `,
  ];
  private canNavigate(href: string) {
    try {
      return ['http:', 'https:'].includes(new URL(href, this.ownerDocument.baseURI).protocol);
    } catch {
      return false;
    }
  }
  render() {
    const explicit = this.items.findIndex((item) => item.current);
    const current = explicit < 0 ? this.items.length - 1 : explicit;
    return html`<nav part="nav" aria-label=${this.label}>
      <ol>
        ${this.items.map((item, index) => {
          const middle = index > 0 && index < this.items.length - 1 && index !== current;
          const disclosure =
            this.collapsible &&
            index === 1 &&
            this.items.length > (current > 0 && current < this.items.length - 1 ? 3 : 2);
          return html`${
              disclosure
                ? html`<li>
                    <button
                      type="button"
                      aria-label="Intermediate locations"
                      aria-expanded=${this.expanded}
                      @click=${() => (this.expanded = !this.expanded)}
                    >
                      ${this.expanded ? '−' : '…'}
                    </button>
                  </li>`
                : ''
            }
            <li ?hidden=${middle && this.collapsible && !this.expanded}>
              ${index ? html`<span class="separator" aria-hidden="true">/</span>` : ''}${item.href && this.canNavigate(item.href) ? html`<a part="link" href=${item.href} aria-current=${index === current ? 'page' : 'false'}>${item.label}</a>` : html`<span aria-current=${index === current ? 'page' : 'false'}>${item.label}</span>`}
            </li>`;
        })}
      </ol>
    </nav>`;
  }
}
if (!customElements.get('t-breadcrumb')) customElements.define('t-breadcrumb', TBreadcrumb);
declare global {
  interface HTMLElementTagNameMap {
    't-breadcrumb': TBreadcrumb;
  }
}
