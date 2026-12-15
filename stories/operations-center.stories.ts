import { css, html, LitElement } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

const stations = [
  { id: '01', label: 'Kepler', angle: 32, distance: 77 },
  { id: '02', label: 'Vega', angle: 127, distance: 61 },
  { id: '03', label: 'Orion', angle: 235, distance: 86 },
  { id: '04', label: 'Luna', angle: 290, distance: 43 },
];
const time = (tick: number) => new Date((tick + 43200) * 1000).toISOString().slice(11, 19);

class OperationsCenter extends LitElement {
  static properties = { tick: { state: true }, station: { state: true }, running: { state: true } };
  private tick = 84;
  private station = '01';
  private running = false;
  private timer?: number;
  private syncClock = () => {
    window.clearInterval(this.timer);
    if (this.running && !document.hidden && this.isConnected)
      this.timer = window.setInterval(() => this.tick++, 1000);
  };
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('visibilitychange', this.syncClock);
    this.syncClock();
  }
  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this.syncClock);
    window.clearInterval(this.timer);
    super.disconnectedCallback();
  }
  static styles = css`
    :host {
      display: block;
      max-width: 1200px;
      margin: auto;
      padding: clamp(8px, 2vw, 28px);
      color: var(--t-text);
      font: var(--t-font-size)/1.5 var(--t-font);
      overflow-wrap: anywhere;
    }
    header,
    nav,
    .strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    header {
      border-block: 1px solid var(--t-accent);
      padding: 16px 0;
    }
    h1 {
      font-size: clamp(1.35rem, 3vw, 2rem);
      margin: 0;
      letter-spacing: -0.04em;
    }
    small {
      color: var(--t-accent);
      letter-spacing: 0.13em;
      text-transform: uppercase;
    }
    .strip {
      padding: 14px 0;
      color: var(--t-muted);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: 12px;
    }
    section {
      min-width: 0;
      background: var(--t-surface);
      padding: clamp(12px, 1.6vw, 22px);
      border: 1px solid var(--t-border);
      grid-column: span 4;
    }
    .wide {
      grid-column: span 8;
    }
    h2 {
      font: inherit;
      font-size: 0.84em;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--t-accent);
      margin: 0 0 16px;
      border-bottom: 1px solid var(--t-border);
      padding-bottom: 10px;
    }
    t-radar {
      max-width: 17rem;
      margin: auto;
    }
    t-resource-monitor,
    t-signal-strength {
      margin-top: 18px;
    }
    @media (max-width: 860px) {
      section {
        grid-column: span 6;
      }
      .wide {
        grid-column: span 12;
      }
    }
    @media (max-width: 600px) {
      section {
        grid-column: span 12;
      }
    }
  `;
  render() {
    const station = stations.find((s) => s.id === this.station)!;
    const times = Array.from({ length: 60 }, (_, i) => this.tick - 59 + i);
    const signal = (t: number) =>
      Math.round(
        61 +
          14 * Math.sin(t * 0.31) +
          7 * Math.sin(t * 1.5) +
          6 * Math.cos(t * 2.1) +
          Number(this.station) * 2,
      );
    const inbound = times.map(signal);
    const load = signal(this.tick);
    const series = [
      { label: 'Downlink', values: inbound },
      { label: 'Uplink', values: times.map((t) => Math.round(signal(t - 5) * 0.47)) },
    ];
    const events = times
      .filter((t) => t % 5 === 0)
      .slice(-6)
      .reverse()
      .map((t) => ({
        id: String(t),
        time: time(t),
        level: signal(t) > 80 ? 'HIGH' : 'INFO',
        message: station.label + ' received ' + signal(t) + ' Mb/s',
      }));
    return html`<main>
      <header>
        <div>
          <small>Orbital relay &nbsp; / &nbsp; Simulation</small>
          <h1>Operations Center</h1>
        </div>
        <nav aria-label="Simulation controls">
          <t-button
            @click=${() => {
              this.running = !this.running;
              this.syncClock();
            }}
            >${this.running ? 'Pause simulation' : 'Run simulation'}</t-button
          ><t-button ?disabled=${this.running} @click=${() => this.tick++}>Step +1 s</t-button>
        </nav>
      </header>
      <div class="strip">
        <t-indicator
          label="Telemetry"
          state=${this.running ? 'success' : 'warning'}
          message=${this.running ? 'Running' : 'Paused'}
        ></t-indicator
        ><b>STN ${station.id} / ${station.label}</b><time>${time(this.tick)} UTC</time>
      </div>
      <div class="grid">
        <section class="wide">
          <h2>01 / Link history</h2>
          <t-line-chart
            label="Last 60 seconds (Mb/s)"
            .series=${series}
            .labels=${times.map(time)}
          ></t-line-chart>
        </section>
        <section>
          <h2>02 / Tracking</h2>
          <t-radar
            label="Relay"
            .points=${stations}
            .value=${station.id}
            @t-select=${(e: CustomEvent<{ value: string }>) => (this.station = e.detail.value)}
          ></t-radar>
        </section>
        <section>
          <h2>03 / Receiver</h2>
          <t-gauge label="Channel load" variant="segmented" .value=${load}></t-gauge
          ><t-signal-strength label="Signal quality" .value=${load}></t-signal-strength>
        </section>
        <section>
          <h2>04 / Onboard systems</h2>
          <t-resource-monitor
            .label=${station.label}
            .resources=${[
              { label: 'CPU', value: load - 15, max: 100, unit: '%' },
              { label: 'Memory', value: Math.round(load / 7), max: 16, unit: 'GB' },
              { label: 'Storage', value: 92, max: 128, unit: 'GB' },
            ]}
          ></t-resource-monitor>
        </section>
        <section>
          <h2>05 / Carrier</h2>
          <t-waveform
            label="Amplitude"
            .samples=${Array.from({ length: 360 }, (_, i) => (Math.sin(i * 0.69) * Math.cos(i * 0.07 + this.tick) * load) / 100)}
            .rate=${360}
          ></t-waveform>
        </section>
        <section class="wide">
          <h2>06 / Station log</h2>
          <t-event-stream label="Downlink samples" .events=${events}></t-event-stream>
        </section>
        <section>
          <h2>07 / Distribution</h2>
          <t-histogram label="Downlink (Mb/s)" .values=${inbound}></t-histogram>
        </section>
      </div>
    </main>`;
  }
}
if (!customElements.get('operations-center'))
  customElements.define('operations-center', OperationsCenter);
export default {
  title: 'Application/Operations Center',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export const Dashboard: StoryObj = { render: () => html`<operations-center></operations-center>` };
