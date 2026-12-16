import { css, html } from 'lit';
import { HullframeElement } from '../internal/base';
import { terminalStyles } from '../internal/terminal-styles';
/** Display application connection state and request a new attempt.
 * @fires {CustomEvent<null>} t-retry - The user requested a new connection.
 */
export class TConnectionStatus extends HullframeElement {
  static properties = { state: {}, label: {}, attempt: { type: Number } };
  label = 'Connection';
  /** connecting, connected, degraded, disconnected or reconnecting. */
  state = 'disconnected';
  attempt = 0;
  static styles = [
    ...terminalStyles,
    css`
      strong {
        text-transform: capitalize;
      }
      [data-state='connected'] {
        color: var(--t-success);
      }
      button[aria-disabled='true'] {
        color: var(--t-muted);
        cursor: default;
        border-style: dashed;
      }
      [data-state='disconnected'] {
        color: var(--t-danger);
      }
    `,
  ];
  render() {
    const retry = this.state === 'disconnected' || this.state === 'degraded';
    return html`<div class="row">
      <span role="status" aria-atomic="true"
        >${this.label}
        <strong data-state=${this.state}>${this.state}</strong
        >${this.attempt > 0 ? ' / Attempt ' + this.attempt : ''}</span
      >
      <button
        type="button"
        aria-disabled=${!retry}
        @click=${() => {
          if (retry) this.emit('t-retry', null);
        }}
      >
        Retry
      </button>
    </div>`;
  }
}
if (!customElements.get('t-connection-status'))
  customElements.define('t-connection-status', TConnectionStatus);
declare global {
  interface HTMLElementTagNameMap {
    't-connection-status': TConnectionStatus;
  }
}
