import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
import type { PropertyValues } from 'lit';
interface Row {
  left?: string;
  right?: string;
  change: number;
}
function compare(original: string, modified: string) {
  const a = original ? original.split(/\r?\n/) : [],
    b = modified ? modified.split(/\r?\n/) : [];
  const rows: Row[] = [];
  let changes = 0,
    i = 0,
    j = 0,
    endA = a.length,
    endB = b.length;
  function equal() {
    rows.push({ left: a[i++], right: b[j++], change: 0 });
  }
  while (i < endA && j < endB && a[i] === b[j]) equal();
  while (endA > i && endB > j && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  // Bound the alignment matrix. Large replacements remain a single exact remove/add block.
  const n = endA - i,
    m = endB - j;
  const lengths =
    n * m <= 500000 && n && m
      ? Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
      : undefined;
  if (lengths)
    for (let x = n - 1; x >= 0; x--)
      for (let y = m - 1; y >= 0; y--) {
        lengths[x][y] =
          a[i + x] === b[j + y]
            ? lengths[x + 1][y + 1] + 1
            : Math.max(lengths[x + 1][y], lengths[x][y + 1]);
      }
  while (i < endA || j < endB) {
    if (i < endA && j < endB && a[i] === b[j]) {
      equal();
      continue;
    }
    const startA = i,
      startB = j;
    if (!lengths) {
      i = endA;
      j = endB;
    } else
      while (i < endA || j < endB) {
        if (i < endA && j < endB && a[i] === b[j]) break;
        const x = n - endA + i,
          y = m - endB + j;
        if (j === endB || (i < endA && lengths[x + 1][y] >= lengths[x][y + 1])) i++;
        else j++;
      }
    changes++;
    for (let k = 0; k < Math.max(i - startA, j - startB); k++)
      rows.push({
        left: startA + k < i ? a[startA + k] : undefined,
        right: startB + k < j ? b[startB + k] : undefined,
        change: changes,
      });
  }
  while (i < a.length) equal();
  return { rows, changes };
}
/** Compare two texts and step through groups of changed lines. */
export class TDiffViewer extends HullframeElement {
  static properties = {
    original: {},
    modified: {},
    split: { type: Boolean },
    current: { state: true },
  };
  original = '';
  modified = '';
  split = false;
  private current = 0;
  private diff = compare('', '');
  static styles = [
    ...terminalStyles,
    css`
      .panel {
        container-type: inline-size;
      }
      .line {
        border-left: 3px solid transparent;
      }
      .current {
        border-color: var(--t-accent);
      }
      .line > div {
        white-space: pre-wrap;
        padding: 2px 6px;
        min-width: 0;
      }
      .added {
        color: var(--t-success);
        background: var(--t-surface);
      }
      .removed {
        color: var(--t-danger);
        background: var(--t-raised);
      }
      @container (min-width:34em) {
        .split {
          display: grid;
          grid-template-columns: 1fr 1fr;
        }
        .split .added {
          grid-column: 2;
        }
      }
    `,
  ];
  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has('original') || changed.has('modified')) {
      this.diff = compare(this.original, this.modified);
      this.current = this.diff.changes ? 1 : 0;
    }
  }
  private async move(step: number) {
    const n = this.diff.changes;
    this.current = 1 + ((this.current - 1 + step + n) % n);
    await this.updateComplete;
    this.shadowRoot?.querySelector('.current')?.scrollIntoView({ block: 'nearest' });
  }
  render() {
    const { rows, changes } = this.diff;
    return html`<div class="row">
        <button type="button" aria-pressed=${this.split} @click=${() => (this.split = !this.split)}>
          Side by side
        </button>
        <button type="button" ?disabled=${!changes} @click=${() => this.move(-1)}>Previous</button>
        <button type="button" ?disabled=${!changes} @click=${() => this.move(1)}>Next</button>
        <small role="status"
          >${changes ? 'Change ' + this.current + ' of ' + changes : 'No changes'}</small
        >
      </div>
      <div class="panel" role="region" aria-label="Changes" tabindex="0">
        ${rows.map(
          ({ left, right, change }) =>
            html`<div
              class=${'line ' + (this.split ? 'split ' : '') + (change && change === this.current ? 'current' : '')}
            >
              ${
                !change
                  ? html`<div>${left || ' '}</div>
                      ${this.split ? html`<div aria-hidden="true">${right}</div>` : ''}`
                  : html` ${left === undefined ? '' : html`<div class="removed"><span class="visually-hidden">Removed </span>- ${left}</div>`}
                    ${right === undefined ? '' : html`<div class="added"><span class="visually-hidden">Added </span>+ ${right}</div>`}`
              }
            </div>`,
        )}
      </div>`;
  }
}
if (!customElements.get('t-diff-viewer')) customElements.define('t-diff-viewer', TDiffViewer);
declare global {
  interface HTMLElementTagNameMap {
    't-diff-viewer': TDiffViewer;
  }
}
