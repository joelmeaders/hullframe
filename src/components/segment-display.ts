import { html, svg, css } from 'lit';
import { HullframeElement } from '../internal/base';
import { instrumentStyles } from '../internal/instrument';
const digits: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abdeg',
  '3': 'abcdg',
  '4': 'bcfg',
  '5': 'acdfg',
  '6': 'acdefg',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
  '-': 'g',
};
const segments = [
  'M5 3H21',
  'M23 5V21',
  'M23 25V41',
  'M5 43H21',
  'M3 25V41',
  'M3 5V21',
  'M5 23H21',
];
/** Seven-segment numbers, times and decimal readings. */
export class TSegmentDisplay extends HullframeElement {
  static properties = { label: {}, value: {} };
  label = 'Counter';
  value = '00';
  static styles = [
    ...instrumentStyles,
    css`
      .digits {
        display: flex;
        flex-wrap: wrap;
        gap: 0.2em;
        color: var(--t-accent);
      }
      svg {
        width: auto;
        height: 3em;
      }
    `,
  ];
  render() {
    return html`<figure>
      <figcaption>${this.label}</figcaption>
      <span class="visually-hidden">${this.value}</span>
      <div class="digits" aria-hidden="true">
        ${Array.from(this.value, (c) => {
          if (c === ':' || c === '.')
            return html`<svg viewBox="0 0 8 46" fill="currentColor">
              <circle cx="4" cy=${c === ':' ? 32 : 42} r="3" />
              ${c === ':' ? svg`<circle cx="4" cy="14" r="3"/>` : ''}
            </svg>`;
          if (!Object.hasOwn(digits, c)) return html`<span>${c}</span>`;
          return html`<svg viewBox="0 0 26 46">
            ${segments.map((d, i) => svg`<path d=${d} stroke="currentColor" stroke-width="4" opacity=${digits[c].includes('abcdefg'[i]) ? 1 : 0.1}/>`)}
          </svg>`;
        })}
      </div>
    </figure>`;
  }
}
if (!customElements.get('t-segment-display'))
  customElements.define('t-segment-display', TSegmentDisplay);
declare global {
  interface HTMLElementTagNameMap {
    't-segment-display': TSegmentDisplay;
  }
}
