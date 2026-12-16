import { html, nothing, type PropertyValues } from 'lit';
import { HullframeElement } from '../internal/base';
import { productivityStyles } from '../internal/productivity';
import { recoverFocus } from '../internal/floating';
export interface WizardStep {
  label: string;
  prompt: string;
  required?: boolean;
  pattern?: string;
  hint?: string;
}
/** Collect a sequence of answers with native constraint validation.
 * @fires {CustomEvent<{step:number}>} t-step - Current zero-based step.
 * @fires {CustomEvent<{answers:string[]}>} t-finish - Validated answers in step order.
 */
export class TWizard extends HullframeElement {
  static styles = productivityStyles;
  static properties = {
    steps: { attribute: false },
    answers: { attribute: false },
    step: { state: true },
    complete: { state: true },
    error: { state: true },
  };
  steps: WizardStep[] = [];
  answers: string[] = [];
  private step = 0;
  private complete = false;
  private error = '';
  protected willUpdate(changed: PropertyValues) {
    if (changed.has('steps')) {
      this.step = 0;
      this.error = '';
      this.complete = false;
    }
  }
  private async go(step: number, e: Event) {
    const from = this.shadowRoot?.activeElement as HTMLElement;
    e.preventDefault();
    this.step = step;
    this.error = '';
    this.complete = false;
    this.emit('t-step', { step });
    await this.updateComplete;
    recoverFocus(from, this.renderRoot.querySelector('input'));
  }
  render() {
    const current = this.steps[this.step];
    if (!current) return 'No steps';
    return html`<strong role="status"
        >Step ${this.step + 1} of ${this.steps.length} · ${current.label}
        ${this.complete ? '· Complete' : ''}</strong
      >
      <form
        novalidate
        class="stack"
        @submit=${(e: SubmitEvent) => {
          e.preventDefault();
          const field = this.renderRoot.querySelector('input')!;
          if (!field.validity.valid) {
            this.error = field.validationMessage;
            field.focus();
            return;
          }
          if (this.step + 1 < this.steps.length) return this.go(this.step + 1, e);
          this.complete = true;
          this.emit('t-finish', { answers: this.steps.map((_, i) => this.answers[i] ?? '') });
        }}
      >
        <label
          >${current.prompt}${current.required ? ' (required)' : ''}
          <input
            aria-describedby="hint error"
            aria-invalid=${String(!!this.error)}
            ?required=${current.required}
            pattern=${current.pattern ?? nothing}
            .value=${this.answers[this.step] ?? ''}
            @input=${(e: Event) => {
              const values = this.answers.slice();
              values[this.step] = (e.target as HTMLInputElement).value;
              this.answers = values;
              this.error = '';
              this.complete = false;
            }}
        /></label>
        <small id="hint">${current.hint}</small>
        <span id="error" role="alert">${this.error}</span>
        <div class="row">
          <button
            type="button"
            ?disabled=${!this.step}
            @click=${(e: Event) => this.go(this.step - 1, e)}
          >
            Back</button
          ><button>${this.step === this.steps.length - 1 ? 'Finish' : 'Next'}</button>
        </div>
      </form>`;
  }
}
if (!customElements.get('t-wizard')) customElements.define('t-wizard', TWizard);
declare global {
  interface HTMLElementTagNameMap {
    't-wizard': TWizard;
  }
}
