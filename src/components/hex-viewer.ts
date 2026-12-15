import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
const hex = (value: number, width = 2) => value.toString(16).toUpperCase().padStart(width, '0');
const pageSize = 128;
/** Paged byte inspection with offsets and a printable ASCII column. */
export class THexViewer extends HullframeElement {
  static properties = { bytes: { attribute: false }, offset: { type: Number } };
  /** Bytes from 0 to 255. */
  bytes: number[] | Uint8Array = [];
  offset = 0;
  static styles = [
    ...terminalStyles,
    css`
      .line {
        display: grid;
        grid-template-columns: 9ch 24ch 8ch;
        gap: 1ch;
      }
      .line span {
        white-space: pre;
      }
      .line:hover {
        background: var(--t-raised);
      }
      @media (forced-colors: active) {
        strong {
          color: CanvasText;
        }
      }
    `,
  ];
  private page(start: number) {
    this.offset = start;
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel')!;
    panel.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }
  render() {
    const n = this.bytes.length;
    const start =
      Math.max(0, Math.min(Math.floor(this.offset / pageSize) || 0, Math.ceil(n / pageSize) - 1)) *
      pageSize;
    const end = Math.min(n, start + pageSize);
    const rows = [];
    for (let i = start; i < end; i += 8) {
      const chunk = Array.from(this.bytes.slice(i, i + 8));
      rows.push(
        html`<div class="line">
          <strong>${hex(i, 8)}</strong><span>${chunk.map((v) => hex(v)).join(' ')}</span
          ><span
            >${chunk.map((v) => (v >= 32 && v <= 126 ? String.fromCharCode(v) : '.')).join('')}</span
          >
        </div>`,
      );
    }
    return html`<div class="row">
        <button type="button" ?disabled=${!start} @click=${() => this.page(start - pageSize)}>
          Previous
        </button>
        <button type="button" ?disabled=${end >= n} @click=${() => this.page(end)}>Next</button>
        <small role="status"
          >${n ? 'Bytes ' + start + ' to ' + (end - 1) + ' of ' + n : 'No bytes'}</small
        >
      </div>
      <div
        class="panel"
        role="region"
        tabindex="0"
        aria-label="Byte offsets, hexadecimal and ASCII"
      >
        <div class="line"><small>Offset</small><small>Hex</small><small>ASCII</small></div>
        ${rows}
      </div>`;
  }
}
if (!customElements.get('t-hex-viewer')) customElements.define('t-hex-viewer', THexViewer);
declare global {
  interface HTMLElementTagNameMap {
    't-hex-viewer': THexViewer;
  }
}
