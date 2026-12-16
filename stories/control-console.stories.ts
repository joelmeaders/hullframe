import { LitElement, css, html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
const shapes = [
  { value: 'sine', label: 'Sine' },
  { value: 'triangle', label: 'Triangle' },
  { value: 'square', label: 'Square' },
];
const initial = { frequency: 440, gain: 80, level: 72, x: 20, y: 32, shape: 'sine', muted: false };
class ControlConsole extends LitElement {
  static properties = { signal: { state: true }, message: { state: true } };
  private signal = initial;
  private message = '';
  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background: var(--t-bg);
      color: var(--t-text);
      font: var(--t-font-size)/1.5 var(--t-font);
      overflow-wrap: anywhere;
    }
    main {
      max-width: 76rem;
      margin: auto;
      padding: clamp(10px, 3vw, 42px);
      display: grid;
      gap: 14px;
      grid-template-columns: minmax(0, 1fr);
    }
    header,
    footer,
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    header {
      border-bottom: 3px double var(--t-accent);
      padding-bottom: 16px;
    }
    h1,
    h2,
    p {
      margin: 0;
    }
    h1 {
      font-size: 1.6em;
      letter-spacing: 0.04em;
    }
    small {
      color: var(--t-muted);
      font-size: 0.9em;
    }
    strong,
    h2 {
      color: var(--t-accent);
    }
    strong {
      border: 1px solid currentColor;
      padding: 5px 12px;
    }
    h2 {
      font-size: 1em;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .rack {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
      gap: 14px;
    }
    .controls {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    section {
      display: grid;
      min-width: 0;
      grid-template-columns: minmax(0, 1fr);
      align-content: start;
      gap: 16px;
      background: var(--t-surface);
      padding: clamp(10px, 1.5vw, 22px);
      border: 1px solid var(--t-border);
      box-shadow: inset 0 3px var(--t-raised);
    }
    .scope {
      background: var(--t-bg);
      border: 1px solid var(--t-border);
      padding: 12px;
    }
    t-dial,
    t-knob {
      margin-inline: auto;
      width: 100%;
    }
    t-waveform {
      max-width: 36rem;
      margin: auto;
    }
    t-gauge {
      max-width: 17rem;
      margin: auto;
      width: 100%;
    }
    t-slide-confirm {
      min-width: 0;
      width: min(100%, 26rem);
    }
    footer {
      align-items: start;
    }
    @media (max-width: 54rem) {
      .rack {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `;
  private change(patch: Partial<typeof initial>) {
    this.signal = { ...this.signal, ...patch };
    this.message = '';
  }
  render() {
    const { frequency, gain, level, x, y, shape, muted } = this.signal;
    const amplitude = muted ? 0 : (gain * level) / 10000;
    const samples = Array.from({ length: 320 }, (_, i) => {
      const phase = 2 * Math.PI * ((frequency * i) / 32000 + x / 200);
      const sine = Math.sin(phase);
      const wave =
        shape === 'square'
          ? Math.sign(sine)
          : shape === 'triangle'
            ? (2 * Math.asin(sine)) / Math.PI
            : sine;
      return (amplitude * (wave + (Math.sin(phase * 2) * y) / 100)) / (1 + Math.abs(y) / 100);
    });
    const peak = Math.max(...samples.map(Math.abs));
    const rms = Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length);
    return html`<main>
      <header>
        <div>
          <small>HF / LAB 07 &nbsp;·&nbsp; SIGNAL GENERATOR</small>
          <h1>Control Console</h1>
        </div>
        <strong>${muted ? '− MUTED' : '● ACTIVE'}</strong>
      </header>
      <div class="rack">
        <section>
          <h2>01 / Oscilloscope</h2>
          <div class="scope">
            <t-waveform label="Output · 10 ms" .rate=${32000} .samples=${samples}></t-waveform>
          </div>
          <div class="row">
            <span>RMS ${(rms * 100).toFixed(1)}%</span><span>Phase ${Math.round(x * 1.8)}°</span
            ><span>Harmonic ${y}%</span>
          </div>
        </section>
        <section>
          <h2>02 / Output</h2>
          <t-segment-display
            label="Frequency · Hz"
            .value=${String(frequency).padStart(4, '0')}
          ></t-segment-display>
          <t-gauge label="Peak level" variant="needle" .value=${Math.round(peak * 100)}></t-gauge>
        </section>
      </div>
      <div class="rack controls">
        <section>
          <h2>03 / Oscillator</h2>
          <t-dial
            label="Frequency (Hz)"
            min="50"
            max="1200"
            step="5"
            .value=${String(frequency)}
            @input=${(e: Event) => this.change({ frequency: Number((e.target as HTMLInputElement).value) })}
          ></t-dial>
          <t-toggle-group
            label="Wave shape"
            .options=${shapes}
            .values=${[shape]}
            @t-change=${(e: CustomEvent<{ values: string[] }>) => this.change({ shape: e.detail.values[0] ?? shape })}
          ></t-toggle-group>
        </section>
        <section>
          <h2>04 / Modulation</h2>
          <t-xy-pad
            label="Phase and harmonic"
            .x=${x}
            .y=${y}
            @t-input=${(e: CustomEvent<{ x: number; y: number }>) => this.change(e.detail)}
          ></t-xy-pad>
        </section>
        <section>
          <h2>05 / Mixer</h2>
          <t-knob
            label="Gain (%)"
            .value=${String(gain)}
            @input=${(e: Event) => this.change({ gain: Number((e.target as HTMLInputElement).value) })}
          ></t-knob>
          <t-fader
            label="Master (%)"
            .value=${String(level)}
            @input=${(e: Event) => this.change({ level: Number((e.target as HTMLInputElement).value) })}
          ></t-fader>
          <t-toggle-button
            label="Mute"
            .pressed=${muted}
            @t-change=${(e: CustomEvent<{ pressed: boolean }>) => this.change({ muted: e.detail.pressed })}
          ></t-toggle-button>
        </section>
      </div>
      <footer>
        <div>
          <small>LOCAL SIMULATION / NO AUDIO OUTPUT</small>
          <p role="status">${this.message}</p>
        </div>
        <t-slide-confirm
          label="Reset console"
          @t-confirm=${() => {
            this.signal = initial;
            this.message = 'Factory settings restored.';
          }}
        ></t-slide-confirm>
      </footer>
    </main>`;
  }
}
if (!customElements.get('control-console'))
  customElements.define('control-console', ControlConsole);
export default {
  title: 'Application/Control Console',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export const Workspace: StoryObj = { render: () => html`<control-console></control-console>` };
