import { css, html, LitElement } from 'lit';
import { guard } from 'lit/directives/guard.js';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { LogEntry } from '../src/components/log-viewer';

const emptyBytes = new Uint8Array();
const views = ['JSON', 'Hex', 'Code', 'Diff', 'Boot'];
const tabs = views.map((label) => ({ id: label.toLowerCase(), label }));
const commands = [
  'help',
  'status',
  'ping',
  'stream',
  'stop',
  'disconnect',
  'connect',
  'clear',
  ...tabs.map((t) => 'inspect ' + t.id),
];
const welcome = [
  'Hullframe CLI  /  local simulation',
  'Type help for commands. Try ping or inspect hex.',
  '',
  'relay > status',
  'OK   station 07   /   4 channels online',
];
const boot = ['Read relay settings', 'Load packet schema', 'Open simulation', 'Ready'];
const source = 'export const relay = {\n  name: "Aurora",\n  interval: 1000,\n  mode: "sample"\n}';
const clock = (tick: number) => new Date((tick + 47880) * 1000).toISOString().slice(11, 19);
const shortcut = ['Mod', 'K'];
class DeveloperWorkbench extends LitElement {
  static properties = {
    tick: { state: true },
    state: { state: true },
    streaming: { state: true },
    view: { state: true },
    logs: { state: true },
  };
  private tick = 42;
  private state = 'connected';
  private streaming = false;
  private view = 'json';
  private latency = [
    22, 28, 17, 32, 34, 24, 23, 19, 27, 36, 21, 18, 35, 49, 33, 25, 29, 21, 24, 32, 22, 26, 31, 24,
  ];
  private packet = this.snapshot();
  private sequence = 0;
  private logs: LogEntry[] = [
    'Configuration loaded',
    'Channel A ready',
    'Packet delay 49 ms',
    'Route restored',
    'Packet 42 received',
  ].map((message, i) => ({
    id: String(++this.sequence),
    message,
    time: clock(this.tick - 4 + i),
    level: i === 2 ? 'WARN' : 'INFO',
  }));
  private timer?: number;
  private retry?: number;
  private snapshot() {
    return {
      station: 'Aurora / 07',
      sequence: this.tick,
      latency: this.latency.at(-1),
      channels: ['north', 'east', 'west', 'south'],
      link: { state: this.state, mode: 'sample' },
    };
  }
  private get console() {
    return this.renderRoot.querySelector('t-terminal')!;
  }
  private log(message: string, level = 'INFO') {
    this.logs = [
      ...this.logs.slice(-199),
      { id: String(++this.sequence), time: clock(this.tick), level, message },
    ];
  }
  private sample() {
    if (this.state !== 'connected') {
      this.console.write('Offline. Run connect to retry.');
      return;
    }
    this.tick++;
    const ms = 17 + ((this.tick * 17) % 38);
    this.latency = [...this.latency.slice(1), ms];
    this.packet = this.snapshot();
    this.log('Packet ' + this.tick + ' received in ' + ms + ' ms', ms > 45 ? 'WARN' : 'INFO');
  }
  private sync = () => {
    window.clearInterval(this.timer);
    if (this.streaming && this.isConnected && !document.hidden)
      this.timer = window.setInterval(() => this.sample(), 1000);
  };
  private stream(run: boolean) {
    if (run && this.state !== 'connected') {
      this.console.write('Run connect first.');
      return;
    }
    this.streaming = run;
    this.sync();
    this.console.write(run ? 'Receiving one sample per second.' : 'Stream stopped.');
  }
  private reconnect() {
    if (this.state !== 'disconnected') return;
    this.state = 'reconnecting';
    this.log('Retry requested');
    this.retry = window.setTimeout(() => {
      this.state = 'connected';
      this.packet = this.snapshot();
      this.log('Link restored');
      this.console.write('Relay connected.');
    }, 800);
  }
  private execute(e: CustomEvent<{ command: string; args: string[] }>) {
    const { command, args } = e.detail;
    switch (command) {
      case 'clear':
        this.console.clear();
        return;
      case 'ping':
        this.sample();
        if (this.state === 'connected')
          this.console.write('Reply from Aurora in ' + this.packet.latency + ' ms');
        return;
      case 'stream':
      case 'stop':
        this.stream(command === 'stream');
        return;
      case 'disconnect':
        window.clearTimeout(this.retry);
        this.streaming = false;
        this.sync();
        this.state = 'disconnected';
        this.packet = this.snapshot();
        this.log('Relay disconnected', 'ERROR');
        this.console.write('Disconnected. Use Retry or run connect.');
        return;
      case 'connect':
        if (this.state === 'disconnected') this.reconnect();
        else this.console.write('Relay is ' + this.state);
        return;
      case 'inspect':
        if (tabs.some((t) => t.id === args[0])) {
          this.view = args[0];
          this.console.write('Inspector / ' + this.view);
          return;
        }
        this.console.write('Choose json, hex, code, diff or boot.');
        return;
      case 'status':
        this.console.write(
          this.state + ' / packet ' + this.tick + ' / ' + this.packet.latency + ' ms',
        );
        return;
      case 'help':
        this.console.write(commands.join('  '));
        return;
      default:
        this.console.write('Unknown command. Type help.');
    }
  }
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('visibilitychange', this.sync);
    this.sync();
  }
  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this.sync);
    window.clearInterval(this.timer);
    window.clearTimeout(this.retry);
    if (this.state === 'reconnecting') this.state = 'disconnected';
    super.disconnectedCallback();
  }
  static styles = css`
    :host {
      display: block;
      margin: auto;
      max-width: 1320px;
      overflow-wrap: anywhere;
      color: var(--t-text);
      font: var(--t-font-size)/1.5 var(--t-font);
    }
    main {
      outline: none;
    }
    header,
    footer,
    .row {
      display: flex;
      gap: 12px;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
    }
    header {
      padding-bottom: 18px;
      border-bottom: 2px solid var(--t-accent);
    }
    h1 {
      font-size: clamp(1.3rem, 3vw, 2rem);
      line-height: 1.2;
      margin: 3px 0;
      letter-spacing: -0.045em;
    }
    small,
    h2 {
      font-size: 0.86em;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--t-accent);
      margin: 0;
    }
    .identity {
      display: flex;
      gap: 14px;
      align-items: center;
      flex-wrap: wrap;
    }
    .mark {
      font-size: 1.55em;
      border: 1px solid var(--t-accent);
      padding: 6px 12px;
      color: var(--t-accent);
    }
    .grid {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
      gap: 14px;
      align-items: start;
    }
    section,
    aside {
      min-width: 0;
      display: grid;
      gap: 14px;
      grid-template-columns: minmax(0, 1fr);
    }
    article {
      background: var(--t-surface);
      border: 1px solid var(--t-border);
      padding: clamp(10px, 1.6vw, 20px);
      min-width: 0;
    }
    article > .row {
      padding-bottom: 12px;
      border-bottom: 1px solid var(--t-border);
      margin-bottom: 12px;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: center;
      gap: 16px;
    }
    t-sparkline {
      width: 100%;
    }
    t-ascii-art {
      margin: 20px auto;
      max-width: 24rem;
    }
    .tools {
      padding-block: 14px;
    }
    footer {
      color: var(--t-muted);
      margin-top: 14px;
      padding-top: 10px;
      border-top: 1px solid var(--t-border);
    }
    @media (max-width: 940px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    @media (max-width: 580px) {
      .metrics {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `;
  render() {
    return html`<main
      @keydown=${(e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          this.console.focus();
        }
      }}
    >
      <header>
        <div class="identity">
          <b class="mark" aria-hidden="true">&gt;_</b>
          <div>
            <small>Hullframe / Local simulation</small>
            <h1>Developer Workbench</h1>
          </div>
        </div>
        <t-connection-status
          label="Relay 07"
          .state=${this.state}
          @t-retry=${this.reconnect}
        ></t-connection-status>
      </header>
      <div class="row tools">
        <div class="row">
          <t-indicator
            label="Aurora"
            .state=${this.streaming ? 'success' : 'neutral'}
            .message=${this.streaming ? 'Streaming' : 'Idle'}
          ></t-indicator
          ><span>${clock(this.tick)} UTC</span>
        </div>
        <div class="row">
          <t-button
            variant="secondary"
            ?disabled=${this.state !== 'connected'}
            @click=${() => this.sample()}
            >Send ping</t-button
          >
          <t-button
            ?disabled=${this.state !== 'connected'}
            @click=${() => this.stream(!this.streaming)}
            >${this.streaming ? 'Stop stream' : 'Start stream'}</t-button
          >
        </div>
      </div>
      <div class="grid">
        <section aria-label="Console and traffic">
          <article>
            <div class="row">
              <h2>01 / Terminal</h2>
              <div class="row">
                Focus <t-keyboard-shortcut .keys=${shortcut}></t-keyboard-shortcut>
              </div>
            </div>
            <t-terminal
              label="Session transcript"
              prompt="relay >"
              .output=${guard([], () => welcome)}
              .suggestions=${commands}
              @t-command=${this.execute}
            ></t-terminal>
          </article>
          <article>
            <div class="row">
              <h2>02 / Relay logs</h2>
              <small>${this.logs.length} records</small>
            </div>
            <t-log-viewer label="Relay logs" .entries=${this.logs} follow></t-log-viewer>
          </article>
        </section>
        <aside aria-label="Diagnostics">
          <article>
            <div class="row">
              <h2>03 / Link monitor</h2>
              <small>Last 24 samples</small>
            </div>
            <div class="metrics">
              <t-stat label="Packet" .value=${this.tick}></t-stat
              ><t-sparkline
                label="Latency (ms)"
                .values=${this.latency}
                .threshold=${45}
              ></t-sparkline>
              <t-signal-strength
                label="Signal"
                .value=${this.state === 'connected' ? 110 - this.packet.latency! : 0}
              ></t-signal-strength>
            </div>
          </article>
          <article>
            <div class="row">
              <h2>04 / Data inspector</h2>
              <small>Packet ${this.tick}</small>
            </div>
            <t-tabs
              label="Inspect packet"
              .tabs=${tabs}
              .active=${this.view}
              @t-change=${(e: CustomEvent<{ value: string }>) => (this.view = e.detail.value)}
            >
              <t-json-viewer slot="json" .data=${this.packet}></t-json-viewer>
              <t-hex-viewer
                slot="hex"
                .bytes=${this.view === 'hex' ? new TextEncoder().encode(JSON.stringify(this.packet)) : emptyBytes}
              ></t-hex-viewer>
              <t-code-block
                slot="code"
                label="relay.ts"
                language="ts"
                numbers
                .code=${source}
              ></t-code-block>
              <t-diff-viewer
                slot="diff"
                .original=${source.replace('1000', '5000')}
                .modified=${source}
              ></t-diff-viewer>
              ${
                this.view === 'boot'
                  ? html`<div slot="boot">
                      <t-ascii-art
                        description="Twin peaks"
                        .art=${'     /\\       /\\\n ___/  \\_____/  \\___'}
                      ></t-ascii-art>
                      <t-boot-sequence .messages=${boot}></t-boot-sequence>
                      <t-typewriter text="Aurora / System check"></t-typewriter>
                    </div>`
                  : ''
              }
            </t-tabs>
          </article>
        </aside>
      </div>
      <footer><span>Local commands only / No shell access</span><span>HF 0.5.0</span></footer>
    </main>`;
  }
}
if (!customElements.get('developer-workbench'))
  customElements.define('developer-workbench', DeveloperWorkbench);
export default {
  title: 'Application/Developer Workbench',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export const Workspace: StoryObj = {
  render: () => html`<developer-workbench></developer-workbench>`,
};
