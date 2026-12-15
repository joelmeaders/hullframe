import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
import './copy-button';
const tokens =
  /(\/\/.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:const|let|var|function|return|true|false|null|if|else|new|await|async|class|import|from|export|interface|type|number|string|boolean)\b|\b\d+(?:\.\d+)?\b)/g;
function highlight(line: string) {
  return line
    .split(tokens)
    .map((part, i) =>
      i % 2
        ? html`<span
            class=${part.startsWith('//') ? 'comment' : /^["']/.test(part) ? 'literal' : 'keyword'}
            >${part}</span
          >`
        : part,
    );
}
/** Read and copy plain source with optional JavaScript, TypeScript or JSON coloring. */
export class TCodeBlock extends HullframeElement {
  static properties = {
    label: {},
    code: {},
    language: {},
    numbers: { type: Boolean },
    highlighted: { attribute: false },
  };
  label = 'Source';
  code = '';
  language = 'text';
  numbers = false;
  /** One-based line numbers. */
  highlighted: number[] = [];
  static styles = [
    ...terminalStyles,
    css`
      .row {
        justify-content: space-between;
      }
      .line {
        display: flex;
        align-items: baseline;
        gap: 10px;
        padding-inline: 6px;
        border-left: 3px solid transparent;
      }
      .selected {
        border-color: var(--t-accent);
        background: var(--t-raised);
      }
      .number {
        min-width: 3ch;
        color: var(--t-muted);
        text-align: right;
        user-select: none;
      }
      code {
        min-width: 0;
        tab-size: 2;
      }
      .keyword {
        color: var(--t-accent);
      }
      .comment {
        color: var(--t-muted);
      }
      .literal {
        color: var(--t-success);
      }
    `,
  ];
  render() {
    const lines = new Set(this.highlighted);
    const color = ['js', 'ts', 'javascript', 'typescript', 'json'].includes(
      this.language.toLowerCase(),
    );
    return html`<div class="row">
        <strong>${this.label}</strong
        ><t-copy-button
          label="Copy code"
          .value=${this.code}
          ?disabled=${!this.code}
        ></t-copy-button>
      </div>
      <div role="region" aria-label=${this.label} tabindex="0" class="panel">
        ${this.code.split(/\r?\n/).map(
          (line, i) =>
            html`<div class=${lines.has(i + 1) ? 'line selected' : 'line'}>
              ${lines.has(i + 1) ? html`<span class="visually-hidden">Highlighted line ${i + 1}</span>` : ''}
              ${this.numbers ? html`<span class="number" aria-hidden="true">${i + 1}</span>` : ''}
              <code>${line ? (color ? highlight(line) : line) : ' '}</code>
            </div>`,
        )}
      </div>`;
  }
}
if (!customElements.get('t-code-block')) customElements.define('t-code-block', TCodeBlock);
declare global {
  interface HTMLElementTagNameMap {
    't-code-block': TCodeBlock;
  }
}
