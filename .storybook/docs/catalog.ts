/** One example recipe per component. All four framework examples use this data. */
export interface ExampleNode {
  tag: string;
  props?: Record<string, unknown>;
  attrs?: Record<string, string>;
  children?: (ExampleNode | string)[];
}
export interface ComponentGuide {
  purpose: string;
  usage: string[];
  accessibility: string[];
  example: Omit<ExampleNode, 'tag'>;
  event?: { name: string; read: string; description: string };
  action?: { label: string; method: 'show' };
  form?: 'value' | 'values' | 'checked' | 'files';
  guide?: 'icons' | 'spinners';
}
const choices = [
  { value: 'archive', label: 'Archive' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'restricted', label: 'Restricted', disabled: true },
];
const valueEvent = {
  name: 'input',
  read: 'target.value',
  description:
    'Read the new string from event.target.value. Programmatic updates do not emit input.',
};
const checkedEvent = {
  name: 'change',
  read: 'target.checked',
  description: 'Read the boolean from event.target.checked.',
};
const selectEvent = {
  name: 't-select',
  read: 'detail.value',
  description: 'Read the selected identifier from event.detail.value.',
};
const fieldAccess = [
  'Use a visible label. Help and error text are linked to the native field inside the shadow root.',
  'An external HTML label can focus the field through its for attribute. Keep the label property to name the native control inside the shadow root.',
  'Set name to include the field in form submission. Set error to show application feedback. Use native validity or framework validators for rules.',
];
const field = (
  purpose: string,
  props: Record<string, unknown>,
  usage: string[] = [],
  extra: Partial<ComponentGuide> = {},
): ComponentGuide => ({
  purpose,
  usage: ['Works with HTML forms, including disabled fieldsets, validation, and reset.', ...usage],
  accessibility: fieldAccess,
  example: { props },
  event: valueEvent,
  form: 'value',
  ...extra,
});
export const guides: Record<string, ComponentGuide> = {
  't-dial': field(
    'Set a numeric value with a rotary dial.',
    { label: 'Frequency', name: 'frequency', value: '62', min: 0, max: 100, step: '1' },
    ['Turn the pointer on the face or use the slider. Choose min, max and step to set limits.'],
  ),
  't-knob': field(
    'Adjust a compact rotary control.',
    { label: 'Gain', name: 'gain', value: '40', min: 0, max: 100, step: '5' },
    ['Set step to any for continuous control. Use the slider for precise keyboard adjustment.'],
  ),
  't-fader': field(
    'Mix levels with a horizontal or vertical slider.',
    { label: 'Volume', name: 'volume', value: '70', vertical: false },
    ['Use vertical for a bottom-to-top scale. Arrow keys adjust one step.'],
  ),
  't-joystick': {
    purpose: 'Steer two axes with optional spring return.',
    usage: ['Each axis ranges from -100 to 100. Set autoCenter to return to zero after release.'],
    accessibility: ['Use the two named sliders or the Center button instead of dragging.'],
    example: { props: { label: 'Pan', x: -24, y: 36, autoCenter: true } },
    event: {
      name: 't-input',
      read: 'detail',
      description: 'Use x and y for live movement. Listen for t-change when the user commits.',
    },
  },
  't-xy-pad': {
    purpose: 'Choose a pair of coordinates.',
    usage: ['Press or drag within the pad. Positive X points right. Positive Y points up.'],
    accessibility: ['Use the sliders to set each coordinate independently. Center resets both.'],
    example: { props: { label: 'Focus', x: 28, y: -16 } },
    event: {
      name: 't-change',
      read: 'detail',
      description: 'Read x and y from -100 to 100. Listen for t-input for previews.',
    },
  },
  't-toggle-button': {
    purpose: 'Switch a persistent action on or off.',
    usage: ['Set pressed for the initial state. Use the default slot to replace the text.'],
    accessibility: ['Keep the action name stable. Space or Enter toggles the pressed state.'],
    example: { props: { label: 'Monitor', pressed: true } },
    event: { name: 't-change', read: 'detail', description: 'Read the pressed boolean.' },
  },
  't-toggle-group': {
    purpose: 'Select one or more independent modes.',
    usage: [
      'Set multiple to allow several choices. Use unique option values. Activating a selected option clears it.',
    ],
    accessibility: ['Tab between enabled choices and use Space to toggle one.'],
    example: {
      props: {
        label: 'Channels',
        multiple: true,
        options: [
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Bravo' },
          { value: 'c', label: 'Charlie', disabled: true },
        ],
        values: ['a'],
      },
    },
    event: {
      name: 't-change',
      read: 'detail',
      description: 'Read the selected identifiers in values.',
    },
  },
  't-slide-confirm': {
    purpose: 'Require a deliberate confirmation.',
    usage: [
      'Drag the handle to the right edge and release. Only a completed gesture triggers the action.',
    ],
    accessibility: [
      'Activate the button twice without dragging. Escape or Cancel stops confirmation.',
    ],
    example: { props: { label: 'Reset console' } },
    event: {
      name: 't-confirm',
      read: 'detail',
      description: 'Run the confirmed action. The event has no payload.',
    },
  },
  't-stepper': field(
    'Adjust a number with compact step buttons.',
    { label: 'Channels', name: 'channels', value: '4', min: '1', max: '16', step: '1' },
    ['Set min, max and step. Type a value, use arrow keys, or press a named step button.'],
  ),
  't-hotkey-input': field(
    'Record a keyboard shortcut.',
    { label: 'Open monitor', name: 'shortcut', value: 'Shift+M', reserved: ['Alt+P'] },
    [
      'Focus the field and press a combination. List shortcuts already in use in reserved. Tab leaves the field. Delete clears it. The application registers the shortcut.',
    ],
  ),
  't-pin-input': field(
    'Enter a PIN or one-time code.',
    { label: 'Verification code', name: 'code', length: 6, value: '', required: true },
    [
      'Set length for the digit count. Pasting keeps digits and leading zeros. Use masked to hide a PIN. Avoid logging codes.',
    ],
    { event: undefined },
  ),
  't-duration-input': field(
    'Enter a duration down to milliseconds.',
    { label: 'Run time', name: 'duration', value: '01:30:00.250' },
    [
      'Use hours:minutes:seconds with an optional fraction of up to three digits. Hours may exceed 23. Read milliseconds for a numeric total.',
    ],
  ),
  't-unit-input': field(
    'Pair a numeric quantity with a measurement unit.',
    { label: 'Distance', name: 'distance', value: '12', unit: 'km', units: ['m', 'km', 'mi'] },
    [
      'Set units and the initial unit. Changing the unit keeps the number. Listen for t-unit to convert it in your app. The form submits distance and distance-unit in this example.',
    ],
  ),
  't-inline-edit': {
    purpose: 'Edit a text value in place.',
    usage: [
      'Activate Edit to open a draft. Save commits the new value. Listen for t-cancel when a draft is discarded.',
    ],
    accessibility: ['Press Enter to save or Escape to cancel. Focus returns to Edit.'],
    example: { props: { label: 'Preset', value: 'Night shift', required: true } },
    event: { name: 't-save', read: 'detail', description: 'Store the new string in value.' },
  },
  't-drag-drop': {
    purpose: 'Reorder items with a pointer or keyboard.',
    usage: [
      'Supply stable IDs. Drag the grip onto another row and release. Dropping outside cancels the move.',
    ],
    accessibility: [
      'Use the named Up and Down buttons without dragging. A status message announces the new position.',
    ],
    example: {
      props: {
        label: 'Signal chain',
        items: [
          { id: 'in', label: 'Input' },
          { id: 'eq', label: 'Equalizer' },
          { id: 'out', label: 'Output' },
        ],
      },
    },
    event: {
      name: 't-change',
      read: 'detail',
      description: 'Read the moved ID, from and to indices, and reordered items.',
    },
  },
  't-data-grid': {
    purpose: 'Edit, sort and group a table of records.',
    usage: [
      'Give rows unique IDs and match column keys to record properties. Mark editable columns. The grid shows 25 rows per page. Pin a column in wide layouts.',
    ],
    accessibility: [
      'Tab to the column button to sort. Use arrow keys on the width slider. Scroll the table on narrow screens.',
    ],
    example: {
      props: {
        label: 'Assignments',
        columns: [
          { key: 'task', label: 'Task', editable: true },
          { key: 'team', label: 'Team' },
          { key: 'hours', label: 'Hours', editable: true },
        ],
        rows: [
          { id: 'A1', task: 'Map orbit', team: 'Ops', hours: 8 },
          { id: 'B2', task: 'Check relay', team: 'Research', hours: 4 },
          { id: 'C3', task: 'Link station', team: 'Ops', hours: 12 },
        ],
      },
    },
    event: {
      name: 't-edit',
      description: 'Save the changed row ID, column key and typed value.',
      read: 'detail',
    },
  },
  't-virtual-list': {
    purpose: 'Read large text collections without mounting every row.',
    usage: [
      'Supply strings and replace the array for live updates. The window includes nearby rows.',
    ],
    accessibility: ['Use the row number to jump. Activate a row to read its full text.'],
    example: {
      props: {
        label: 'Log entries',
        items: [
          'Packet 1 · relay online',
          'Packet 2 · relay online',
          'Packet 3 · relay online',
          'Packet 4 · relay online',
          'Packet 5 · relay online',
          'Packet 6 · relay online',
          'Packet 7 · relay online',
          'Packet 8 · relay online',
          'Packet 9 · relay online',
          'Packet 10 · relay online',
          'Packet 11 · relay online',
          'Packet 12 · relay online',
          'Packet 13 · relay online',
          'Packet 14 · relay online',
          'Packet 15 · relay online',
          'Packet 16 · relay online',
          'Packet 17 · relay online',
          'Packet 18 · relay online',
        ],
      },
    },
    event: { name: 't-select', description: 'Read the zero-based index and text.', read: 'detail' },
  },
  't-file-explorer': {
    purpose: 'Browse and rename files in an application directory.',
    usage: [
      'Give every entry a unique ID. A parent ID links it to a folder. Omit parent at the root. Select an entry to rename it.',
    ],
    accessibility: [
      'Use Open and Up to navigate. Tile view changes the layout. Duplicate names trigger a message.',
    ],
    example: {
      props: {
        items: [
          { id: 'ops', name: 'Operations', folder: true },
          { id: 'log', name: 'report.log', parent: 'ops' },
          { id: 'read', name: 'notes.txt' },
        ],
        view: 'list',
      },
    },
    event: {
      name: 't-rename',
      description: 'Persist the new name by ID. Listen for t-select to open files.',
      read: 'detail',
    },
  },
  't-drop-zone': {
    purpose: 'Collect files for an application upload.',
    usage: [
      'Use multiple to allow a batch. Start the upload in your application and set progress from 0 to 100.',
    ],
    accessibility: [
      'Keep the native browse control available as a keyboard alternative to dropping files.',
    ],
    example: { props: { label: 'Add project files', multiple: true } },
    event: {
      name: 't-files',
      description: 'Read the files array and handle the upload.',
      read: 'detail',
    },
  },
  't-kanban': {
    purpose: 'Move work between project stages.',
    usage: [
      'Use unique IDs. Each card references a column. Listen for t-select to inspect a card.',
    ],
    accessibility: ['Choose a destination or use Up and Down. The board announces moves.'],
    example: {
      props: {
        columns: [
          { id: 'ready', label: 'Ready' },
          { id: 'doing', label: 'In progress' },
          { id: 'done', label: 'Complete' },
        ],
        cards: [
          { id: 'A1', label: 'Map orbit', column: 'ready', description: 'Navigation' },
          { id: 'B2', label: 'Check relay', column: 'ready', description: 'Telemetry' },
          { id: 'C3', label: 'Link station', column: 'done' },
        ],
      },
    },
    event: {
      name: 't-change',
      description: 'Store the new cards array and moved card ID.',
      read: 'detail',
    },
  },
  't-scheduler': {
    purpose: 'Plan activities by day, week or month.',
    usage: [
      'Set ISO dates and optional 24-hour times. Handle t-date to add work and t-select to edit an entry.',
    ],
    accessibility: [
      'Each date button names the full date. The period is announced when you navigate.',
    ],
    example: {
      props: {
        date: '2026-12-15',
        view: 'week',
        entries: [
          { id: 'A1', date: '2026-12-15', label: 'Map orbit', time: '09:30' },
          { id: 'B2', date: '2026-12-17', label: 'Check relay', time: '11:00' },
        ],
      },
    },
    event: { name: 't-change', description: 'Read the new date and view.', read: 'detail' },
  },
  't-gantt': {
    purpose: 'Compare task duration, completion and dependencies.',
    usage: [
      'Use inclusive ISO dates. Reference preceding tasks by ID. Set progress from 0 to 100.',
    ],
    accessibility: ['Dates, percentages and dependency names accompany the bars.'],
    example: {
      props: {
        tasks: [
          { id: 'A1', label: 'Map orbit', start: '2026-12-15', end: '2026-12-18', progress: 75 },
          {
            id: 'B2',
            label: 'Check relay',
            start: '2026-12-19',
            end: '2026-12-21',
            progress: 20,
            dependencies: ['A1'],
          },
        ],
      },
    },
    event: { name: 't-select', description: 'Open the selected task by ID.', read: 'detail' },
  },
  't-filter-builder': {
    purpose: 'Group conditions and save filters for later use.',
    usage: [
      'Define field keys and allowed operators. Nest AND or OR groups. Listen for t-save and store saved filters in your application.',
    ],
    accessibility: [
      'Use the named fieldsets and Remove buttons. Saving a name again replaces its filter.',
    ],
    example: {
      props: {
        fields: [
          { key: 'team', label: 'Team', operators: ['is', 'contains'] },
          { key: 'hours', label: 'Hours', operators: ['above', 'below'] },
        ],
        filter: {
          match: 'AND',
          rules: [
            { field: 'team', operator: 'is', value: 'Ops' },
            { match: 'OR', rules: [{ field: 'hours', operator: 'above', value: '4' }] },
          ],
        },
      },
    },
    event: {
      name: 't-apply',
      description: 'Evaluate the filter tree in the application.',
      read: 'detail',
    },
  },
  't-property-grid': {
    purpose: 'Edit typed properties in one panel.',
    usage: [
      'Use stable field keys. Supply text, numbers or booleans. Add options for a choice or min and max for a number.',
    ],
    accessibility: ['Each input uses its field label. Use readonly for locked values.'],
    example: {
      props: {
        label: 'Mission settings',
        fields: [
          { key: 'name', label: 'Mission', value: 'Aurora' },
          { key: 'hours', label: 'Hours', value: 8, min: 0 },
          { key: 'team', label: 'Team', options: ['Ops', 'Research'], value: 'Ops' },
          { key: 'active', label: 'Active', value: true },
        ],
      },
    },
    event: { name: 't-edit', description: 'Save the updated field by key.', read: 'detail' },
  },
  't-transfer-list': {
    purpose: 'Move choices between available and selected lists.',
    usage: [
      'Supply unique item IDs. Set values to the initial selected IDs. Disabled entries stay in their list.',
    ],
    accessibility: [
      'Mark entries with Space and activate Add selected or Remove selected. The control announces the count moved.',
    ],
    example: {
      props: {
        items: [
          { id: 'A1', label: 'Map orbit' },
          { id: 'B2', label: 'Check relay' },
          { id: 'C3', label: 'Link station' },
        ],
        values: ['C3'],
      },
    },
    event: { name: 't-change', description: 'Read the selected IDs from values.', read: 'detail' },
  },
  't-wizard': {
    purpose: 'Collect answers one step at a time.',
    usage: [
      'Define a prompt for each step. Use required and pattern for validation. Back preserves earlier answers.',
    ],
    accessibility: ['Explain each pattern with a hint. Focus follows the active question.'],
    example: {
      props: {
        steps: [
          { label: 'Project', prompt: 'Project name', required: true },
          {
            label: 'Code',
            prompt: 'Project code',
            pattern: '[A-Z]{3}',
            hint: 'Enter three capital letters.',
            required: true,
          },
        ],
      },
    },
    event: {
      name: 't-finish',
      description: 'Use the answers array in step order.',
      read: 'detail',
    },
  },
  't-query-builder': {
    purpose: 'Build a structured query from application fields.',
    usage: [
      'List allowed operators for each key. Add conditions and validate the rules before running them in your app.',
    ],
    accessibility: ['Each condition has a numbered group and labeled controls.'],
    example: {
      props: {
        fields: [
          { key: 'team', label: 'Team', operators: ['is', 'contains'] },
          { key: 'hours', label: 'Hours', operators: ['above', 'below'] },
        ],
        rules: [{ field: 'team', operator: 'is', value: 'Ops' }],
      },
    },
    event: {
      name: 't-query',
      description: 'Read rules containing field, operator and value.',
      read: 'detail',
    },
  },
  't-inspector': {
    purpose: 'Inspect grouped settings for the selected object.',
    usage: ['Choose unique group labels. Give every property a stable key and a typed value.'],
    accessibility: [
      'Use short group names and meaningful labels. Keep the groups in reading order.',
    ],
    example: {
      props: {
        groups: [
          {
            label: 'Project',
            fields: [
              { key: 'name', label: 'Mission', value: 'Aurora' },
              { key: 'hours', label: 'Hours', value: 8, min: 0 },
            ],
          },
          {
            label: 'Routing',
            fields: [
              { key: 'team', label: 'Team', options: ['Ops', 'Research'], value: 'Ops' },
              { key: 'active', label: 'Active', value: true },
            ],
          },
        ],
      },
    },
    event: {
      name: 't-change',
      description: 'Apply the new value by group and key.',
      read: 'detail',
    },
  },
  't-terminal': {
    purpose: 'Run application commands and read a transcript.',
    usage: [
      'Supply suggestions and output. Call write(text) to append a response or clear() to reset the transcript. The default limit is 500 entries. Listen for t-command and handle each command in your app.',
    ],
    accessibility: [
      'Give the transcript a label. Output is announced politely. Keep high-volume traffic in a log viewer.',
    ],
    example: {
      props: {
        label: 'Relay console',
        prompt: 'relay >',
        suggestions: ['help', 'status', 'inspect node', 'inspect link', 'clear'],
        output: ['Relay console ready.', 'Type ins to see suggestions.'],
      },
    },
    event: {
      name: 't-command',
      read: 'detail.command',
      description:
        'Read the submitted value, command and args from event.detail. The console never executes shell commands.',
    },
  },
  't-command-input': {
    purpose: 'Edit a command with suggestions and history.',
    usage: [
      'Enter submits the line. Single or double quotes keep spaces in one argument. Replace history with up to 100 earlier lines, oldest first.',
    ],
    accessibility: [
      'Use Up and Down for history. Right completes the first matching suggestion at the end of the line. Escape restores a draft or clears the line.',
    ],
    example: {
      props: {
        label: 'Command',
        prompt: 'orbit $',
        suggestions: ['inspect node', 'inspect link', 'status', 'help'],
        history: ['help', 'status'],
      },
    },
    event: {
      name: 't-command',
      read: 'detail.value',
      description:
        'Read value, command and args from event.detail. Handle the command in the application.',
    },
  },
  't-log-viewer': {
    purpose: 'Inspect a stream of timestamped messages.',
    usage: [
      'Replace entries with unique IDs in time order. Search messages or choose a severity. Follow moves to the newest entry. Choose Older entries to load 100 more rows.',
    ],
    accessibility: [
      'Pause to hold the current snapshot while you search. The scroll area is keyboard accessible. New rows do not trigger speech.',
    ],
    example: {
      props: {
        label: 'Relay logs',
        entries: [
          { id: '1', time: '12:40:01', level: 'INFO', message: 'Relay ready' },
          { id: '2', time: '12:40:03', level: 'WARN', message: 'High latency' },
          { id: '3', time: '12:40:04', level: 'ERROR', message: 'Packet lost' },
        ],
        follow: true,
      },
    },
  },
  't-code-block': {
    purpose: 'Read and copy a source listing.',
    usage: [
      'Use text for plain code or js, ts or json for basic token coloring. Set numbers and pass one-based line numbers in highlighted.',
    ],
    accessibility: [
      'Highlighted lines have an edge marker and a spoken label. Copy code requires clipboard permission in a secure context.',
    ],
    example: {
      props: {
        label: 'relay.ts',
        language: 'ts',
        numbers: true,
        highlighted: [2],
        code: 'export function relay(id: string) {\n  return "Connected to " + id;\n}',
      },
    },
  },
  't-diff-viewer': {
    purpose: 'Compare two versions of text.',
    usage: [
      'Pass original and modified strings. Use split for two columns. Large replacements may appear as one change.',
    ],
    accessibility: [
      'Use Previous and Next to move between changes. Signs and text identify added and removed lines. Narrow panels use one column.',
    ],
    example: {
      props: {
        original: 'mode = standby\nrate = 20\nhost = relay\nretry = false',
        modified: 'mode = active\nrate = 20\nhost = relay\nretry = true',
        split: false,
      },
    },
  },
  't-json-viewer': {
    purpose: 'Explore JSON values and copy a property path.',
    usage: [
      'Pass JSON data. Expand a branch or search paths, including collapsed branches. Select a key and use Copy path.',
    ],
    accessibility: [
      'Use Toggle to expand or collapse a branch. The selected path is announced and stays visible when you filter.',
    ],
    example: {
      props: {
        data: { station: 'Vega', link: { state: 'ready', latency: 24 }, channels: ['A', 'B'] },
      },
    },
  },
  't-hex-viewer': {
    purpose: 'Inspect bytes in hexadecimal and ASCII.',
    usage: [
      'Pass an array of bytes or a Uint8Array. The offset selects a 128-byte page. A dot represents a nonprintable byte.',
    ],
    accessibility: [
      'Use Previous and Next for pages. Focus the region to scroll horizontally and keep byte columns aligned.',
    ],
    example: {
      props: {
        bytes: [72, 85, 76, 76, 70, 82, 65, 77, 69, 0, 18, 23, 241, 65, 66, 67, 10, 13],
        offset: 0,
      },
    },
  },
  't-ascii-art': {
    purpose: 'Display text artwork with a description.',
    usage: ['Keep the spaces and line breaks in art. The font scales to fit the available width.'],
    accessibility: [
      'Provide a description that conveys the meaning of the picture. Wide art can scroll.',
    ],
    example: {
      props: {
        description: 'Mountain peaks under two stars',
        art: '        *            +\n       /\\       /\\\n      /  \\  /\\/  \\\n ____/    \\/      \\____',
      },
    },
  },
  't-boot-sequence': {
    purpose: 'Play a startup sequence with progress.',
    usage: [
      'Pass an ordered list of messages. Set interval in milliseconds. Zero shows the final result.',
    ],
    accessibility: [
      'Pause, resume, skip or replay. Reduced motion shows the finished sequence immediately.',
    ],
    example: {
      props: {
        label: 'Initialize relay',
        messages: ['Verify local configuration', 'Load channel map', 'Connect to relay', 'Ready'],
        interval: 600,
      },
    },
    event: {
      name: 't-complete',
      read: 'detail',
      description: 'Playback ended or the user skipped it. No payload is required.',
    },
  },
  't-typewriter': {
    purpose: 'Reveal a message one character at a time.',
    usage: ['Set speed in milliseconds per character. Set it to zero to show the full message.'],
    accessibility: [
      'The complete text is available to screen readers. Pause or finish at any time. Reduced motion displays the full text.',
    ],
    example: { props: { text: 'Telemetry restored. All stations are online.', speed: 55 } },
    event: {
      name: 't-complete',
      read: 'detail',
      description: 'Playback ended or the user finished it. No payload is required.',
    },
  },
  't-keyboard-shortcut': {
    purpose: 'Show a shortcut for the current platform.',
    usage: [
      'Use Mod for Command on Apple devices or Ctrl elsewhere. Set platform to auto, mac or pc.',
    ],
    accessibility: ['The shortcut has a plain text equivalent. Your app must handle the keys.'],
    example: { props: { keys: ['Mod', 'Shift', 'P'], platform: 'auto' } },
  },
  't-connection-status': {
    purpose: 'Show a connection state and request a retry.',
    usage: [
      'Set state to connecting, connected, degraded, disconnected or reconnecting. Update attempt as your app retries.',
    ],
    accessibility: [
      'Status changes are announced politely. Retry is available for degraded or disconnected links.',
    ],
    example: { props: { label: 'Relay', state: 'disconnected', attempt: 2 } },
    event: {
      name: 't-retry',
      read: 'detail',
      description: 'Start a new connection attempt in the app. The event has no payload.',
    },
  },
  't-sparkline': {
    purpose: 'Compare recent samples against a limit.',
    usage: ['Set values in time order. The dashed line marks the threshold.'],
    accessibility: ['The text reports the last reading, change, range and limit.'],
    example: {
      props: {
        label: 'Latency (ms)',
        values: [18, 26, 21, 42, 38, 58, 44, 67, 54, 64, 78, 72],
        threshold: 60,
      },
    },
  },
  't-line-chart': {
    purpose: 'Compare time series at the same instant.',
    usage: [
      'Use equally long series with finite readings. Replace the array to update the plot. Hover or drag across the chart to inspect samples.',
    ],
    accessibility: [
      'Use the slider arrows to hear each value. Escape or Latest returns to the newest sample.',
    ],
    example: {
      props: {
        label: 'Traffic (MB/s)',
        series: [
          { label: 'Inbound', values: [18, 26, 21, 42, 38, 58, 44, 67, 54, 64, 78, 72] },
          { label: 'Outbound', values: [8, 13, 7, 17, 9, 12, 28, 16, 24, 14, 22, 31] },
        ],
        labels: [
          '12:00',
          '12:05',
          '12:10',
          '12:15',
          '12:20',
          '12:25',
          '12:30',
          '12:35',
          '12:40',
          '12:45',
          '12:50',
          '12:55',
        ],
      },
    },
  },
  't-bar-chart': {
    purpose: 'Compare categories side by side or as totals.',
    usage: [
      'Use equal-length series of nonnegative values. Set horizontal to turn the bars or stacked to combine them.',
    ],
    accessibility: [
      'Read the values under the plot in category order. Each row lists series in drawing order.',
    ],
    example: {
      props: {
        label: 'Requests',
        series: [
          { label: 'Read', values: [23, 54, 35] },
          { label: 'Write', values: [14, 17, 29] },
        ],
        labels: ['North', 'East', 'West'],
        horizontal: false,
        stacked: false,
      },
    },
  },
  't-area-chart': {
    purpose: 'Compare contributions to a changing total.',
    usage: [
      'Supply equal-length series. Use stacked with nonnegative samples for cumulative bands. Replace series for a new window.',
    ],
    accessibility: [
      'Move the slider to inspect each contribution. Press Escape to follow the latest sample.',
    ],
    example: {
      props: {
        label: 'Memory (GB)',
        series: [
          { label: 'Inbound', values: [18, 26, 21, 42, 38, 58, 44, 67, 54, 64, 78, 72] },
          { label: 'Outbound', values: [8, 13, 7, 17, 9, 12, 28, 16, 24, 14, 22, 31] },
        ],
        stacked: true,
      },
    },
  },
  't-donut-chart': {
    purpose: 'Show how categories divide a total.',
    usage: [
      'Supply nonnegative amounts in clockwise order from the top. Set center to a short summary.',
    ],
    accessibility: ['The list gives each name, amount and percentage in drawing order.'],
    example: {
      props: {
        label: 'Disk space (GB)',
        items: [
          { label: 'Media', value: 54 },
          { label: 'System', value: 18 },
          { label: 'Free', value: 28 },
        ],
        center: '72% used',
      },
    },
  },
  't-histogram': {
    purpose: 'Count readings in equal intervals.',
    usage: [
      'Choose 1 to 64 bins. Each includes its lower edge. Only the last includes its upper edge.',
    ],
    accessibility: ['Open Bin counts to read the exact intervals and totals.'],
    example: {
      props: {
        label: 'Response time (ms)',
        values: [3, 5, 6, 7, 7, 8, 9, 9, 10, 11, 13, 15, 17, 23],
        bins: 6,
      },
    },
  },
  't-heatmap': {
    purpose: 'Show activity by day or by location.',
    usage: [
      'Supply labeled cells in row order. Set columns to seven for weeks or choose another grid width up to 31.',
    ],
    accessibility: ['Larger marks mean higher activity. Open Cell values for the full list.'],
    example: {
      props: {
        label: 'Daily activity',
        columns: 7,
        cells: [
          { label: 'Dec 1', value: 18 },
          { label: 'Dec 2', value: 26 },
          { label: 'Dec 3', value: 21 },
          { label: 'Dec 4', value: 42 },
          { label: 'Dec 5', value: 38 },
          { label: 'Dec 6', value: 58 },
          { label: 'Dec 7', value: 44 },
          { label: 'Dec 8', value: 67 },
          { label: 'Dec 9', value: 54 },
          { label: 'Dec 10', value: 64 },
          { label: 'Dec 11', value: 78 },
          { label: 'Dec 12', value: 72 },
          { label: 'Dec 13', value: 32 },
          { label: 'Dec 14', value: 12 },
        ],
      },
    },
  },
  't-network-graph': {
    purpose: 'Map connected services.',
    usage: ['Use unique IDs. Set x and y as percentages. List outgoing IDs in links.'],
    accessibility: [
      'Numbered nodes match the rows below. Each row names the outgoing connections.',
    ],
    example: {
      props: {
        label: 'Service dependencies',
        nodes: [
          { id: 'web', label: 'Client', x: 5, y: 50, links: ['api'] },
          { id: 'api', label: 'Gateway', x: 47, y: 50, links: ['cache', 'db'] },
          { id: 'cache', label: 'Cache', x: 90, y: 12 },
          { id: 'db', label: 'Database', x: 90, y: 88 },
        ],
      },
    },
  },
  't-gauge': {
    purpose: 'Read a measurement against a fixed range.',
    usage: [
      'Set min and max in the same units as value. Choose circle, semicircle, segmented or needle.',
    ],
    accessibility: ['The meter exposes the value and range. Display the unit as text.'],
    example: { props: { label: 'Processor', value: 72, unit: '%', variant: 'semicircle' } },
  },
  't-stat': {
    purpose: 'Compare a current reading to a previous one.',
    usage: [
      'Set previous to show the numeric difference. Pass history in time order for a trend line.',
    ],
    accessibility: ['Include the unit. The signed change remains readable without the chart.'],
    example: {
      props: {
        label: 'Requests',
        value: 72,
        previous: 58,
        unit: 'req/s',
        history: [18, 26, 21, 42, 38, 58, 44, 67, 54, 64, 78, 72],
      },
    },
  },
  't-radar': {
    purpose: 'Find a station by bearing and distance.',
    usage: [
      'Use unique IDs, clockwise degrees from north and a distance of 0 to 100 percent. Set value to the selected ID.',
    ],
    accessibility: [
      'Use the point selector for overlapping markers. Selection announces the name, bearing and distance.',
    ],
    example: {
      props: {
        label: 'Stations',
        points: [
          { id: 'a', label: 'North', angle: 20, distance: 72 },
          { id: 'b', label: 'Delta', angle: 115, distance: 66 },
          { id: 'c', label: 'West', angle: 248, distance: 58 },
        ],
        value: 'a',
      },
    },
    event: selectEvent,
  },
  't-waveform': {
    purpose: 'Inspect a signed signal or recording.',
    usage: [
      'Replace samples to stream a window. Supply rate in samples per second for duration. The trace keeps column peaks.',
    ],
    accessibility: [
      'The summary gives peak amplitude, sample count and duration. Provide a transcript for speech.',
    ],
    example: {
      props: {
        label: 'Audio channel',
        samples: [
          0, 0.1, -0.15, 0.34, -0.7, 0.5, -0.25, 0.24, -0.12, 0.1, -0.5, 0.82, -0.6, 0.2, -0.1, 0,
        ],
        rate: 80,
      },
    },
  },
  't-segment-display': {
    purpose: 'Show a counter or time using seven segments.',
    usage: [
      'Pass digits as a string to keep leading zeros. Use a colon, decimal point or minus sign as needed.',
    ],
    accessibility: [
      'A text equivalent preserves the whole reading. Include the unit in the label.',
    ],
    example: { props: { label: 'Elapsed time', value: '03:48:21' } },
  },
  't-dot-matrix': {
    purpose: 'Display a short message on a dot grid.',
    usage: [
      'Use letters A to Z, numbers, spaces and simple punctuation. Letters render in capitals.',
    ],
    accessibility: ['The original message is available as text. Keep messages short.'],
    example: { props: { label: 'Destination', value: 'GATE 07' } },
  },
  't-indicator': {
    purpose: 'Report a change in connection or service state.',
    usage: [
      'Set state to neutral, success, warning or danger. Set message to the state in plain language.',
    ],
    accessibility: ['The status is announced politely. Use this for occasional transitions.'],
    example: { props: { label: 'Uplink', state: 'success', message: 'Online' } },
  },
  't-signal-strength': {
    purpose: 'Show the strength of a connection.',
    usage: [
      'Set value from zero to 100. Zero means offline. Values above 40 are fair and above 70 are strong.',
    ],
    accessibility: ['A percentage and quality label accompany the bars.'],
    example: { props: { label: 'Receiver', value: 78 } },
  },
  't-resource-monitor': {
    purpose: 'Compare utilization across resources.',
    usage: [
      'Provide a positive max and the same unit for each row’s value and capacity. Replace resources to refresh.',
    ],
    accessibility: ['Each meter has a name and a text reading. Include the capacity and unit.'],
    example: {
      props: {
        label: 'Node 04',
        resources: [
          { label: 'CPU', value: 32, max: 100, unit: '%' },
          { label: 'Memory', value: 11, max: 16, unit: 'GB' },
          { label: 'Storage', value: 72, max: 128, unit: 'GB' },
          { label: 'Network', value: 128, max: 500, unit: 'Mb/s' },
        ],
      },
    },
  },
  't-event-stream': {
    purpose: 'Review a stream of timestamped events.',
    usage: [
      'Replace events with a newest-first array of unique IDs. Filter by level or message. Set limit from 1 to 500.',
    ],
    accessibility: [
      'Pause to read a snapshot. Resume restores current events. Rows do not interrupt screen readers.',
    ],
    example: {
      props: {
        label: 'Activity',
        events: [
          { id: 'b', time: '12:04', level: 'INFO', message: 'Snapshot complete' },
          { id: 'a', time: '12:01', level: 'WARN', message: 'Backup delayed' },
        ],
        limit: 50,
      },
    },
  },
  't-app-shell': {
    purpose: 'Arrange navigation and content in a responsive application frame.',
    usage: [
      'Place your header, navigation and footer in named slots. Below 40 rem of container width the navigation moves above the workspace.',
    ],
    accessibility: ['Give each workspace a distinct label. Keep controls in reading order.'],
    example: {
      props: { label: 'Recordings' },
      children: [
        { tag: 'strong', attrs: { slot: 'header' }, children: ['Signal archive'] },
        { tag: 'span', attrs: { slot: 'navigation' }, children: ['Library'] },
        { tag: 'p', attrs: { style: 'margin:14px' }, children: ['Recording 04'] },
        { tag: 't-status-bar', attrs: { slot: 'footer' }, props: { message: 'Ready' } },
      ],
    },
  },
  't-sidebar': {
    purpose: 'Switch application views from a sidebar.',
    usage: [
      'Give each item a unique value, label and icon. Use section for groups and badge for a count. Set collapsed for icons only. Read t-toggle detail.collapsed to save this preference.',
    ],
    accessibility: [
      'Tab to a destination and press Enter or Space. Names and counts remain available in the compact view.',
    ],
    example: {
      props: {
        label: 'Library',
        value: 'inbox',
        items: [
          { value: 'inbox', label: 'Inbox', icon: 'folder', badge: '4' },
          { value: 'saved', label: 'Saved', icon: 'file', section: 'Personal' },
        ],
      },
    },
    event: selectEvent,
  },
  't-status-bar': {
    purpose: 'Show connection state, progress and secondary details.',
    usage: [
      'Update message when a task finishes. Put metrics in the default slot and shortcuts or details in the end slot.',
    ],
    accessibility: ['Only the message is a live region. Keep frequent updates outside it.'],
    example: {
      props: { message: 'Connected' },
      children: ['4 channels', { tag: 'span', attrs: { slot: 'end' }, children: ['48 kHz'] }],
    },
  },
  't-button-group': {
    purpose: 'Keep related actions together.',
    usage: [
      'Slot buttons in reading order. Set vertical to stack buttons with equal widths. Each action keeps its own click handler.',
    ],
    accessibility: ['Name the group and each button. Tab moves through enabled actions.'],
    example: {
      props: { label: 'Playback' },
      children: [
        { tag: 't-button', children: ['Play'] },
        { tag: 't-button', children: ['Pause'] },
      ],
    },
  },
  't-split-button': {
    purpose: 'Offer one main action and a menu of alternatives.',
    usage: [
      'Listen for t-action on primary activation and t-select on menu selection. Set loading or disabled to block both controls.',
    ],
    accessibility: [
      'Give menuLabel a specific name. Arrow Down opens the alternatives. Escape returns focus.',
    ],
    example: {
      props: {
        label: 'Export',
        menuLabel: 'Export formats',
        options: [
          { value: 'csv', label: 'Export CSV' },
          { value: 'json', label: 'Export JSON' },
        ],
      },
    },
    event: selectEvent,
  },
  't-context-menu': {
    purpose: 'Offer commands for one object.',
    usage: [
      'Place non-interactive content in the default slot. Right-click it or hold it for 600 ms. Supply children for nested actions and unique values for siblings. Only leaf actions emit t-select.',
    ],
    accessibility: [
      'Use the visible button or Shift+F10. Right Arrow enters a group. Left Arrow returns. Escape closes the menu.',
    ],
    example: {
      props: {
        label: 'Recording actions',
        options: [
          { value: 'move', label: 'Move', children: [{ value: 'archive', label: 'Archive' }] },
          { value: 'delete', label: 'Delete', disabled: true },
        ],
      },
      children: ['Channel 04'],
    },
    event: selectEvent,
  },
  't-dock': {
    purpose: 'Arrange application controls in one adjustable row or column.',
    usage: [
      'Put elements in the default slot, the place for content without a slot name. Native controls and existing components keep their own values, events, and keyboard behavior. Wrap plain text in an element.',
      'The dock styles its own editor and separators. Style native child controls in your application CSS, with readable colors and sizes that fit the available strip.',
      'Use orientation="horizontal" or "vertical". align accepts start, end, center, or justify. Justify distributes space between items without stretching their controls. The strip scrolls instead of wrapping.',
      'Give each item a unique data-dock-id or id and a useful data-dock-label. Supply order as an array of those identifiers. Missing items append in child order. Reordering changes rendered slot order without moving application-owned child elements.',
      'Select Edit to reveal drag handles. Select Dock settings to open Move earlier/later, Dock position, and Width/Height controls. These provide click, touch, and keyboard alternatives to dragging. Native hr elements are movable separators.',
      'Activate a handle with Enter or Space to open its matching settings control. Item handles also select their item for Move earlier/later.',
      'placement accepts inline, top, bottom, left, and right. Parent snapping requires a positioned parent with enough height, such as position:relative; min-height:360px. Set snapTarget="viewport" to use browser edges.',
      'autoOrient chooses a row at top/bottom and a column at left/right when snapping. Set autoOrient to false to keep an explicit orientation. Width and height use CSS pixels; zero selects automatic sizing. Configure minWidth, maxWidth, minHeight, maxHeight, and step as needed.',
      'Listen to t-change to save committed order, position, orientation, and dimensions. t-input reports drag previews. Escape or pointer cancellation restores the previous committed state. External property changes emit no user event.',
      'disabled affects dock editing controls. Set disabled on application controls separately when their actions are unavailable. The dock restores its owned slot and separator attributes when items leave or it disconnects.',
    ],
    accessibility: [
      'Give the group a useful label. Give each interactive child its own accessible name, which assistive technology can announce. The dock uses normal Tab order and does not intercept text-field or composite-widget keys.',
      'Every drag action has a native click and keyboard alternative. The move handle uses physical arrow directions for edge snapping; the resize handle uses left/right for width and up/down for height. Shift multiplies the size step by ten.',
      'Focused content retains its identity after reordering. Unavailable items recover to a visible item handle during editing or the Edit control. Disabled editing uses the named group. Outside focus and application-handler focus changes remain intact.',
      'The item strip remains one row or column at small sizes. Use its native scrolling to reach overflow content. Keep critical controls available elsewhere when a fixed dock can cover application content.',
      'Committed moves, snapping, and sizing use one polite status message. Avoid announcing the same change from another application live region. Pointer previews do not produce repeated status announcements. Manual assistive-technology and physical touch checks remain required.',
    ],
    example: {
      props: {
        label: 'Workspace dock',
        orientation: 'horizontal',
        align: 'start',
        width: 640,
        height: 112,
        order: ['archive', 'separator', 'filter', 'refresh'],
      },
      children: [
        {
          tag: 't-button',
          attrs: { 'data-dock-id': 'archive', 'data-dock-label': 'Archive' },
          children: ['Open archive'],
        },
        {
          tag: 'hr',
          attrs: { 'data-dock-id': 'separator', 'data-dock-label': 'Command separator' },
        },
        {
          tag: 't-input',
          attrs: { 'data-dock-id': 'filter', 'data-dock-label': 'Record filter' },
          props: { label: 'Filter records', value: 'missions' },
        },
        {
          tag: 't-button',
          attrs: { 'data-dock-id': 'refresh', 'data-dock-label': 'Refresh' },
          children: ['Refresh records'],
        },
      ],
    },
    event: {
      name: 't-change',
      read: 'detail',
      description:
        'Save event.detail after a committed user action. It includes operation, source, order, placement, orientation, width, and height. Listen to t-edit for edit mode changes and t-input for previews.',
    },
  },
  't-accordion': {
    purpose: 'Reveal optional details without leaving the page.',
    usage: [
      'Use a short question or section name as the label. Put the answer in the default slot.',
      'Set open to expand it programmatically. Each accordion works independently.',
    ],
    accessibility: [
      'The native disclosure supports Enter and Space. Keep essential information outside collapsed content.',
    ],
    example: {
      props: { label: 'What happens to my data?' },
      children: ['Your files stay in this workspace.'],
    },
    event: {
      name: 't-toggle',
      read: 'detail.open',
      description: 'The detail.open boolean reports the expanded state.',
    },
  },
  't-alert': {
    purpose: 'Keep relevant feedback beside the task it explains.',
    usage: [
      'Choose info, success, warning, or danger. Put the message in the default slot.',
      'Use dismissible for optional notices. A dismissal hides this instance. Remove or replace it when your application no longer needs it.',
    ],
    accessibility: [
      'Use urgent only for an interruption that must be announced immediately. Include text that explains the status.',
      'Keep the dismiss action readable and keyboard reachable when text is enlarged.',
    ],
    example: {
      props: { variant: 'success', dismissible: true },
      children: ['Your configuration was saved.'],
    },
    event: {
      name: 't-dismiss',
      read: 'detail',
      description: 'The notice was dismissed. No payload is required.',
    },
  },
  't-avatar': {
    purpose: 'Identify a person with an image or initials.',
    usage: [
      'Set name for the accessible identity and initials. Add src for an image.',
      'A missing or failed image falls back to initials. Sizes are small, medium, and large.',
    ],
    accessibility: [
      'Use a meaningful name. An adjacent profile link needs its own accessible name.',
    ],
    example: { props: { name: 'Ellen Ripley', size: 'large' } },
  },
  't-badge': {
    purpose: 'Summarize a compact state such as Ready or Offline.',
    usage: [
      'Place status text in the default slot. Variants are neutral, success, warning, danger, and accent.',
      'Use an alert or toast when a new status needs an announcement.',
    ],
    accessibility: ['Always include text. A badge is not an interactive button or a live region.'],
    example: { props: { variant: 'success' }, children: ['Operational'] },
  },
  't-breadcrumb': {
    purpose: 'Show the current location within a hierarchy.',
    usage: [
      'Set collapsible to hide intermediate locations until the user expands the path. The current page remains visible.',
      'Supply items with label and optional href/current. The final item is current by default.',
      'Use real application URLs for preceding locations. Replace the items array when navigation changes.',
      'Long labels and filenames wrap without truncation. Native links retain their complete names and URLs.',
    ],
    accessibility: [
      'Give multiple breadcrumb landmarks distinct labels. The current item exposes aria-current.',
      'Links have a minimum 24-by-24 CSS pixel target. Keyboard activation follows native browser link behavior.',
    ],
    example: {
      props: {
        label: 'Project location',
        items: [
          { label: 'Home', href: '/' },
          { label: 'telemetry_archive_2026_09_26_observation_reports.json', href: '#archive' },
          { label: 'observation_report_2026_09_26_orbital_telemetry.json' },
        ],
      },
    },
    event: {
      name: 'click',
      read: 'type',
      description:
        'Native link clicks bubble through the breadcrumb. Handling a click does not cancel navigation unless the application calls preventDefault().',
    },
  },
  't-button': {
    purpose: 'Start an action or submit a form.',
    usage: [
      'Use type="submit" or type="reset" inside a form. The default type is button.',
      'Variants are primary, secondary, ghost, and danger. Sizes are small, medium, and large.',
      'Set loading while an action is pending. Loading also blocks repeat activation.',
      'Add hold to any variant, for example <t-button hold variant="danger">Discard draft</t-button>. Hold for one second, then release. Move away or release early to cancel.',
      'With a keyboard or screen reader, activate twice. Escape or moving focus cancels. Handle the bubbling click. Capture listeners can see attempts before confirmation. Other ways to submit a form are independent of this button.',
    ],
    accessibility: [
      'Use a specific action label in the default slot. Native keyboard and disabled behavior are preserved.',
      'Keep completion and error feedback available after loading ends.',
    ],
    example: { props: { variant: 'primary' }, children: ['Save configuration'] },
    event: {
      name: 'click',
      read: 'type',
      description:
        'Listen for the native click event. A submit button also submits its associated form.',
    },
  },
  't-chip': {
    purpose: 'Show one compact filter or token, with optional selection and removal actions.',
    usage: [
      'Set label to the visible text. Variants are neutral, accent, success, warning, and danger; sizes are small, medium, and large.',
      'Set selectable for a pressed button. User activation changes selected and emits t-toggle with detail.selected and detail.label.',
      'Set removable for a separate named button. t-remove requests removal but keeps the element in place. Remove it in your application and move focus to a logical next control.',
      'Start and end slots accept decorative icons. Use t-tags-input when editable tokens must submit through a form.',
    ],
    accessibility: [
      'Selection uses a native button with aria-pressed. The removal button says Remove followed by the label. Both actions work with Enter and Space.',
      'Keep labels meaningful and state visible beyond color. Preserve a focus destination when removing a focused chip.',
      'Disabled actions cannot toggle or request removal. Static chips are text, not buttons.',
    ],
    example: {
      props: {
        label: 'Engineering',
        variant: 'accent',
        selectable: true,
        removable: true,
      },
      children: [{ tag: 't-icon', attrs: { slot: 'start' }, props: { name: 'folder' } }],
    },
    event: {
      name: 't-toggle',
      read: 'detail.selected',
      description:
        'Read the pressed state from event.detail.selected. Removal sends t-remove with detail.label and leaves DOM removal and focus placement to your application.',
    },
  },
  't-card': {
    purpose: 'Group related content with a heading and optional footer.',
    usage: [
      'Use heading and footer slots around the default body slot.',
      'Compose controls inside the card. The card itself is not clickable.',
    ],
    accessibility: [
      'Use a real heading element in the heading slot when the content introduces a document section.',
    ],
    example: {
      children: [
        { tag: 'h2', attrs: { slot: 'heading' }, children: ['Mission archive'] },
        { tag: 'p', children: ['Your workspace is ready.'] },
        { tag: 'span', attrs: { slot: 'footer' }, children: ['Updated just now'] },
      ],
    },
  },
  't-calendar': {
    purpose: 'Choose one date from an inline, terminal-styled calendar.',
    usage: [
      'Use a YYYY-MM-DD value and optional min/max bounds. month sets the displayed YYYY-MM month.',
      'An invalid or out-of-range programmatic value stays unchanged and shows a status. Choosing an available date corrects it.',
      'Set firstDayOfWeek from 0 (Sunday) through 6 (Saturday). locale controls month, weekday, and date names.',
      'The calendar is a selection widget, not a form field. Use t-date-picker or t-date-range-picker for typed entry, validation, and FormData.',
      'Set range with rangeStart and rangeEnd to mark an interval. Selection events still identify one chosen day.',
    ],
    accessibility: [
      'One day is in the Tab order. Arrow keys move by day or week; Home/End move within a week; Page Up/Down move by month and Shift moves by year.',
      'Month navigation has named buttons, the month heading announces changes, and selected and unavailable days have grid states.',
      'Check calendar speech and touch behavior with your target assistive technologies before release.',
    ],
    example: {
      props: {
        label: 'Mission date',
        value: '2026-09-24',
        month: '2026-09',
        min: '2026-09-01',
        max: '2026-10-31',
        locale: 'en-US',
        firstDayOfWeek: 1,
      },
    },
    event: {
      name: 't-change',
      read: 'detail.value',
      description:
        'Read the selected ISO date from detail.value. Programmatic value changes do not emit an event.',
    },
  },
  't-date-picker': {
    purpose: 'Enter or choose one date in a form-associated terminal field.',
    usage: [
      'Type a complete YYYY-MM-DD date, or open the modal calendar and select a day.',
      'Use name for FormData and required, min, and max for validation. Empty optional fields submit an empty value.',
      'The input keeps ISO order in every locale. locale and firstDayOfWeek control the calendar presentation.',
      'Set readonly to keep the submitted value without allowing edits. disabled omits the value from FormData.',
    ],
    accessibility: [
      'The native text field has a visible label, format instruction, and one changing error description.',
      'The named calendar button opens a modal. Focus moves to the selected or current day. Escape cancels and returns focus to the button.',
      'The date grid supports arrows, Home/End, Page Up/Down, and Shift+Page Up/Down. Test speech and touch with target devices before release.',
    ],
    example: {
      props: {
        name: 'mission',
        label: 'Mission date',
        value: '2026-09-24',
        min: '2026-09-01',
        max: '2026-10-31',
        locale: 'en-US',
        firstDayOfWeek: 1,
        required: true,
      },
    },
    event: {
      name: 'input',
      read: 'target.value',
      description:
        'Read the ISO date from event.target.value after typing or calendar selection. Calendar selection also emits t-change with detail.value.',
    },
    form: 'value',
  },
  't-date-range-picker': {
    purpose: 'Enter or choose a start and end date as one form value.',
    usage: [
      'Enter two YYYY-MM-DD dates, or open the calendar and choose a start followed by an end.',
      'value uses START/END, such as 2026-09-24/2026-10-01. FormData submits that one string under name.',
      'Initial start/end attributes or properties also form an interval. An explicit value attribute (including empty), or a nonempty initial value property, takes precedence. Reset restores that initial configuration.',
      'Calendar choices stay in a draft until both days are selected. Escape cancels the draft. Choosing an earlier second day starts a new draft.',
      'required needs both dates. min and max bound each date; the end cannot precede the start.',
      'readonly keeps the submitted range without edits. disabled omits it from FormData.',
    ],
    accessibility: [
      'A native fieldset names the two labeled text inputs. A visible format note and one error message describe them.',
      'The calendar button opens a modal and moves focus into the date grid. A polite instruction changes once when selection moves from start to end.',
      'The grid names range endpoints and marks intervening dates. Escape returns focus without changing the form value. Test speech and touch with target devices.',
    ],
    example: {
      props: {
        name: 'mission',
        label: 'Mission window',
        value: '2026-09-24/2026-10-01',
        min: '2026-09-01',
        max: '2026-10-31',
        locale: 'en-US',
        firstDayOfWeek: 1,
        required: true,
      },
    },
    event: {
      name: 'input',
      read: 'target.value',
      description:
        'Read START/END from event.target.value after typing or a completed calendar selection. Calendar completion also emits t-change with detail.start, detail.end, and detail.value.',
    },
    form: 'value',
  },
  't-time-picker': {
    purpose: 'Enter or choose a 24-hour time in a form-associated terminal field.',
    usage: [
      'Type HH:mm, such as 09:30, or open the modal and choose hours and minutes. The value has no date or timezone.',
      'Use name for FormData and required, min, and max for validation. Bounds use HH:mm and do not span midnight.',
      'Use time applies a draft. Cancel or Escape leaves the submitted value unchanged.',
      'readonly keeps the submitted value without allowing edits. disabled omits it from FormData.',
    ],
    accessibility: [
      'The native text field has a visible label, a 24-hour format instruction, and a changing error description.',
      'The named trigger opens a modal with labeled native hour and minute selects. Unavailable choices are disabled.',
      'Focus moves to hours when the modal opens and returns to the trigger when it closes. Test speech and touch with target devices.',
    ],
    example: {
      props: {
        name: 'launch',
        label: 'Launch time',
        value: '09:30',
        min: '08:00',
        max: '18:00',
        required: true,
      },
    },
    event: {
      name: 'input',
      read: 'target.value',
      description:
        'Read HH:mm from event.target.value after typing or applying a choice. Applying a changed choice also emits t-change with detail.value.',
    },
    form: 'value',
  },
  't-checkbox': field(
    'Choose an independent boolean option.',
    { name: 'telemetry', label: 'Enable telemetry', checked: true },
    [
      'checked controls selection; value controls the submitted value (default on). Unchecked boxes are omitted from FormData.',
      'Use switch for a switch presentation, or choose t-switch.',
    ],
    { form: 'checked', event: checkedEvent },
  ),
  't-color-picker': field(
    'Choose a color through a native picker, text, or named swatches.',
    {
      name: 'color',
      label: 'Marker color',
      value: '#f5ba5b',
      swatches: [
        { value: '#f5ba5b', label: 'Amber' },
        { value: '#a6e88b', label: 'Phosphor' },
      ],
    },
    [
      'Values use six-digit hexadecimal text. Invalid text remains visible and fails validation.',
      'Empty text is allowed unless required. The native picker appearance varies by browser.',
    ],
  ),
  't-combobox': field(
    'Search a list and select one known option.',
    {
      name: 'department',
      label: 'Department',
      options: [
        ...choices,
        {
          value: 'telemetry',
          label: 'Telemetry / environmental_sensor_validation_and_calibration_team',
        },
      ],
      value: 'archive',
    },
    [
      'Options use { value, label, disabled? }. Replace the array to update results.',
      'Typing filters the list. Only an enabled option becomes the submitted value. Set loading while your application obtains options.',
      'Long option labels wrap within the popup. Its options scroll vertically, while a loading notice remains visible below them.',
    ],
    {
      accessibility: [
        ...fieldAccess,
        'Arrow keys move through options; Enter selects; Escape dismisses the list.',
        'Empty results keep field focus and show emptyMessage as a status notice. No selection list is expanded until options return. Loading lists expose aria-busy.',
      ],
    },
  ),
  't-command-palette': {
    purpose: 'Offer searchable application commands in a modal.',
    usage: [
      'Commands use { value, label, description?, keywords?, disabled? }. Supply the available actions; handle selection in the application.',
      'Call show() from an opener. The component does not install a global keyboard shortcut.',
    ],
    accessibility: [
      'Focus moves into the modal. Escape closes it and focus returns to the opener. The background cannot scroll.',
      'Keep command labels specific. Communicate loading and empty results.',
      'Empty or unmatched results keep search focus and show a status notice. No selection list is expanded until matches return. Loading lists expose aria-busy.',
    ],
    example: {
      props: {
        heading: 'Workspace commands',
        commands: [
          { value: 'archive', label: 'Open archive', description: 'Browse saved records' },
          { value: 'settings', label: 'Workspace settings' },
        ],
      },
    },
    event: selectEvent,
    action: { label: 'Find a command', method: 'show' },
  },
  't-copy-button': {
    purpose: 'Copy a known value after a deliberate user action.',
    usage: [
      'Set value to the text to copy and label to the action name.',
      'Clipboard access requires a secure context and browser permission. Handle t-copy-error if the application needs additional recovery.',
    ],
    accessibility: [
      'Focus stays on the button. Success or failure is announced only after the clipboard operation finishes.',
    ],
    example: { props: { value: 'mission --status', label: 'Copy status command' } },
    event: {
      name: 't-copy',
      read: 'detail.value',
      description:
        'Copy succeeded. detail.value contains the copied text. t-copy-error reports failure.',
    },
  },
  't-description-list': {
    purpose: 'Present terms and their corresponding values.',
    usage: [
      'Set items to { term, value } objects. Values render as text.',
      'The default slot accepts additional native dt/dd pairs, optionally grouped in div elements.',
    ],
    accessibility: [
      'Native description-list semantics preserve the relationship between each term and value.',
    ],
    example: {
      props: {
        items: [
          { term: 'Vessel', value: 'Nostromo' },
          { term: 'Status', value: 'Ready' },
        ],
      },
    },
  },
  't-dialog': {
    purpose: 'Focus attention on a decision or contained task.',
    usage: [
      'Set heading and place the body in the default slot. Put actions in footer.',
      'Call show() from an opener and close() after completing or canceling the task.',
    ],
    accessibility: [
      'Native modal semantics, focus containment, Escape, and focus restoration are built in.',
      'The background stays fixed. Long dialog content can scroll. Keep a clear way to close the task.',
    ],
    example: {
      props: { heading: 'Review settings' },
      children: ['Review your configuration before continuing.'],
    },
    action: { label: 'Review settings', method: 'show' },
    event: {
      name: 't-close',
      read: 'detail',
      description: 'The dialog closed and focus restoration ran.',
    },
  },
  't-divider': {
    purpose: 'Separate related groups of content.',
    usage: ['Use vertical inside a row with an explicit height. The default is horizontal.'],
    accessibility: [
      'The component exposes separator semantics and orientation. Do not use it as the only section label.',
    ],
    example: {},
  },
  't-drawer': {
    purpose: 'Edit or inspect a focused task beside the page.',
    usage: [
      'Choose placement="start" or "end". Use the body and footer slots.',
      'Call show() from an opener and close() when the task is complete.',
    ],
    accessibility: [
      'This is a modal drawer: focus stays inside and the background cannot scroll.',
      'Escape closes it and restores focus. Long content remains scrollable.',
    ],
    example: {
      props: { heading: 'Workspace details', placement: 'end' },
      children: ['Archive contains six documents.'],
    },
    action: { label: 'Open workspace details', method: 'show' },
    event: { name: 't-close', read: 'detail', description: 'The drawer closed.' },
  },
  't-empty-state': {
    purpose: 'Explain why an area has no content and what to do next.',
    usage: [
      'Set heading and put useful guidance in the default slot.',
      'Use the icon and actions slots to add a relevant symbol or next action.',
    ],
    accessibility: [
      'Write a concrete heading and useful recovery text. A decorative illustration must not replace that explanation.',
    ],
    example: {
      props: { heading: 'No saved searches' },
      children: ['Save a search to find these records again.'],
    },
  },
  't-file-input': field(
    'Select local files for an application-managed workflow.',
    { name: 'attachments', label: 'Attachments', accept: '.txt,.pdf', multiple: true },
    [
      'Read files as FileList | null. Selection does not upload anything.',
      'accept is a picker hint, not validation of file contents. Validate uploads in your application. Reset clears the selection.',
    ],
    {
      form: 'files',
      event: {
        name: 'change',
        read: 'target.files',
        description:
          'Read the selected FileList from event.target.files. No upload occurs automatically.',
      },
    },
  ),
  't-grid': {
    purpose: 'Arrange content in responsive columns.',
    usage: [
      'With columns=0, columns fit the available width. A positive value limits the column count.',
      'Use --t-grid-min and --t-grid-gap for minimum item width and spacing. Items belong in the default slot.',
    ],
    accessibility: [
      'Keep DOM order meaningful. The grid does not change document semantics or keyboard order.',
    ],
    example: {
      props: { columns: 2 },
      children: [
        { tag: 'p', children: ['Archive'] },
        { tag: 'p', children: ['Engineering'] },
      ],
    },
  },
  't-icon': {
    purpose: 'Display a built-in symbol or a registered SVG icon.',
    usage: [
      'Built-in names work after importing the component. A provider prefix alone does not load an icon.',
      'Register provider data before rendering. The shared registry performs no network requests. See the provider recipes below.',
    ],
    accessibility: [
      'Set label for a meaningful standalone icon. Leave it empty when adjacent text supplies the meaning.',
      'Use t-icon-button when the icon performs an action.',
    ],
    example: { props: { name: 'search', label: 'Search', size: 24 } },
    guide: 'icons',
  },
  't-icon-button': {
    purpose: 'Make a compact action with a clear accessible name.',
    usage: [
      'Set name to a built-in or registered icon key and label to the action.',
      'Use size="small|medium|large" for the same action-size terms as t-button. Medium follows the inherited density; small and large use fixed target sizes.',
      'pressed=null is a normal button. Use true or false for a toggle button and update state in the application.',
    ],
    accessibility: [
      'An action label is required even when a tooltip or nearby icon is present. Native focus and activation remain available.',
    ],
    example: { props: { name: 'settings', label: 'Open settings' } },
    event: { name: 'click', read: 'type', description: 'The named native button was activated.' },
    guide: 'icons',
  },
  't-input': field(
    'Collect a short text value with native input behavior.',
    {
      name: 'callsign',
      label: 'Callsign',
      value: 'RIPLEY',
      required: true,
      help: 'Choose a name for this workspace.',
    },
    [
      'Choose a supported native type and autocomplete value. Use t-textarea for multiple lines.',
      'Use minlength, maxlength, pattern, or native type constraints. setCustomValidity() messages must be cleared when the value becomes valid.',
    ],
  ),
  't-link': {
    purpose: 'Navigate to a destination with a native anchor.',
    usage: [
      'Set href and put link text in the default slot. external opens a new tab with opener protection.',
      'Unsupported URL schemes are rejected. disabled removes actionable navigation.',
    ],
    accessibility: [
      'Use text that identifies the destination. Set label when the slot contains only an icon.',
    ],
    example: { props: { href: '/archive' }, children: ['Browse archive'] },
  },
  't-menu': {
    purpose: 'Offer a short list of actions from one trigger.',
    usage: [
      'Options use { value, label, disabled? }. Handle t-select to run the chosen action.',
      'This is a single-level action menu. Use links or a tree for deeper navigation.',
      'Replace options to update an open menu. Keep values stable so focus stays with the same action.',
      'Use emptyMessage to customize the notice when no actions are available. Separators alone do not count as actions.',
      'Trigger and action labels wrap at narrow widths. Long action lists scroll vertically within the space around the trigger.',
    ],
    accessibility: [
      'Arrow keys, Home/End, and typeahead move through enabled actions. Escape dismisses and restores focus.',
      'One enabled action is a tab stop while open. Tab dismisses and continues from the trigger. When no action is enabled, the popup itself supports native keyboard scrolling.',
      'If the focused action disappears or becomes disabled, focus moves to an available action. An empty popup keeps focus on its named group and announces emptyMessage. Escape and Tab still dismiss it. Menu semantics return when actions are available.',
    ],
    example: {
      props: {
        label: 'File actions',
        options: [
          { value: 'rename', label: 'Rename' },
          { value: 'archive', label: 'Archive' },
          {
            value: 'export',
            label: 'Export environmental_readings_2026_09_26_sector17_revision3.json',
          },
        ],
      },
    },
    event: selectEvent,
  },
  't-meter': {
    purpose: 'Display a measurement within a known range.',
    usage: [
      'Set min, max, value, and optional low/high/optimum thresholds.',
      'Use valueText for units or a useful formatted value. Use t-progress for task completion.',
      'Choose solid (default), segmented-thin (2px strokes with 2px gaps), or segmented-thick (6px strokes with 3px gaps). Segment widths stay fixed during the reveal.',
      'Sizes follow the library vocabulary: small (12px, the original/default height), medium (20px), and large (32px). Size changes the track height, not the label.',
      'Add animated to reveal the fill once when the meter first enters the viewport, including a scroll container. Reconnection starts a new entrance. Changing the value or scrolling back does not replay it.',
      'Set --t-meter-duration to change the entrance duration (default: three times --t-motion-slow, normally 720ms). Disable the animated property or use data-motion="off" for immediate display.',
    ],
    accessibility: [
      'Provide a label and understandable units. Do not convey the measurement using color alone.',
      'The native meter exposes the final value and thresholds throughout the animation. Decorative segments are hidden from assistive technology.',
      'Reduced motion and data-motion="off" show the full measurement immediately. Forced colors use the native meter. The fill starts at the inline edge in right-to-left layouts.',
    ],
    example: {
      props: {
        label: 'Storage used',
        value: 42,
        max: 100,
        valueText: '42 GB of 100 GB',
        variant: 'segmented-thin',
        size: 'medium',
        animated: true,
      },
    },
  },
  't-number-input': field(
    'Enter a numeric value with keyboard and step actions.',
    { name: 'crew', label: 'Crew size', value: '4', min: '1', max: '12', step: '1' },
    [
      'The value is a string, including an empty string. Convert it deliberately for application calculations.',
      'stepUp() and stepDown() obey bounds. step="any" permits values without a fixed increment.',
    ],
  ),
  't-pagination': {
    purpose: 'Navigate a bounded set of pages.',
    usage: [
      'total is the record count, pageSize is records per page, and page is one-based.',
      'The component does not fetch or slice records. Use t-change to update displayed data.',
      'Replace total or pageSize when the result set changes. External updates clamp page without emitting t-change.',
    ],
    accessibility: [
      'The current page is identified, bounds disable unavailable navigation, and all buttons have names.',
      'Use native Tab and Enter or Space. A surviving action retains focus. A removed or disabled action recovers to the current page, or the named region when all actions are disabled.',
      'External updates preserve focus outside the component. Application event handlers may move focus deliberately after loading content.',
    ],
    example: { props: { total: 95, pageSize: 10, page: 3, label: 'Archive pages' } },
    event: {
      name: 't-change',
      read: 'detail.page',
      description: 'detail contains page and pageSize. Load or select the corresponding records.',
    },
  },
  't-password-input': field(
    'Enter a password with an optional visibility action.',
    { name: 'password', label: 'Password', autocomplete: 'current-password', required: true },
    [
      'Choose current-password for sign-in or new-password for creation. Do not place real credentials in examples.',
      'revealed controls visibility. t-visibility-change reports detail.revealed after user activation.',
    ],
  ),
  't-popover': {
    purpose: 'Show nearby settings without blocking the whole page.',
    usage: [
      'Set label for the trigger and heading for the panel. Put interactive content in the default slot.',
      'Placement may change near viewport edges. Use a dialog or drawer for a modal task.',
    ],
    accessibility: [
      'The built-in trigger works with keyboard input. Escape and outside activation dismiss the panel.',
      'Keep content reachable and provide meaningful labels for every control inside.',
    ],
    example: {
      props: { label: 'View details', heading: 'Archive status' },
      children: ['All records are synchronized.'],
    },
    event: {
      name: 't-toggle',
      read: 'detail.open',
      description: 'detail.open reports whether the panel is open.',
    },
  },
  't-progress': {
    purpose: 'Show measured or indeterminate task progress.',
    usage: [
      'Set value and max when completion can be measured. Omit value when the remaining work is unknown.',
      'Update the value from real task progress and remove the indicator when complete.',
    ],
    accessibility: [
      'Provide a task-specific label. Announce completion separately when it is useful. Motion preferences stop indeterminate decoration.',
    ],
    example: { props: { label: 'Uploading records', value: 42, max: 100 } },
  },
  't-radio-group': field(
    'Choose exactly one option from a visible set.',
    { name: 'department', label: 'Department', options: choices, value: 'archive' },
    [
      'Choices use { value, label, disabled? }. Values must be unique.',
      'Use horizontal or vertical orientation. Arrow keys move between enabled native radio choices.',
      'Replace options to update choices. Focus follows the same value, then the nearest enabled position. Selection does not change automatically.',
    ],
    {
      accessibility: [
        ...fieldAccess,
        'An empty or fully disabled choice list focuses its named group for required or custom errors. Provide help text when choices are unavailable.',
      ],
    },
  ),
  't-range': field(
    'Choose a value within a continuous numeric range.',
    { name: 'signal', label: 'Signal strength', value: '65', min: 0, max: 100, step: '1' },
    [
      'The submitted value is a numeric string. Use min, max, and step to define the native slider range.',
      'Consider a number input when exact entry matters.',
    ],
  ),
  't-rating': field(
    'Collect a bounded rating.',
    { name: 'rating', label: 'Mission rating', value: '4', max: 5, clearable: true },
    [
      'Use integer strings for selected values; an empty string means unrated. max is clamped to 1–10.',
      'Use orientation="horizontal|vertical". Horizontal is the default; both layouts keep native radio keyboard and form behavior.',
      'clearable adds a named action. Clearing a required rating makes it invalid.',
      'Changing max keeps focus on the same value when possible, then the nearest available rating. A required rating becomes invalid if its selected value is removed.',
    ],
    {
      accessibility: [
        ...fieldAccess,
        'A hidden or disabled clear action returns focus to an available radio, or the visible legend when the whole group is disabled. Outside focus and deliberate application focus changes remain unchanged.',
      ],
    },
  ),
  't-segmented-control': field(
    'Choose one of a few compact, mutually exclusive modes.',
    {
      name: 'mode',
      label: 'Connection mode',
      options: [
        { value: 'quiet', label: 'Quiet' },
        { value: 'balanced', label: 'Balanced' },
      ],
      value: 'balanced',
    },
    [
      'Uses native radios and a string value. Options have value, label, and optional disabled.',
      'Use tabs when each choice reveals a separate content panel.',
      'Replace options to update choices. Focus follows their unique values without selecting another mode automatically.',
    ],
    {
      accessibility: [
        ...fieldAccess,
        'An empty or fully disabled choice list focuses its named group for validation. Give users help text when modes are unavailable.',
      ],
    },
  ),
  't-select': field(
    'Choose one item from a native select list.',
    { name: 'department', label: 'Department', options: choices, value: 'archive' },
    [
      'Supply options as an array, not a JSON attribute. Each option uses value, label, and optional disabled.',
      'Use t-combobox when users need to search a longer list.',
    ],
  ),
  't-multi-select': field(
    'Choose several items from a labeled set of checkboxes.',
    {
      name: 'departments',
      label: 'Departments',
      options: choices,
      values: ['archive'],
      searchable: true,
      help: 'Choose one or more departments.',
    },
    [
      'Supply unique option values through the options property. Each option has value, label, and optional disabled.',
      'Read and set the values array. The value string is its JSON form. Each selection produces one FormData entry under name.',
      'Use searchable to filter the visible choices. Filtering keeps the current selection.',
      'Replace options to update the list. Keep values stable so focus stays with the same choice.',
    ],
    {
      form: 'values',
      event: {
        name: 'input',
        read: 'target.values',
        description:
          'Read the new string array from event.target.values. Programmatic updates do not emit input.',
      },
      accessibility: [
        'The fieldset names the group. Every choice is a native checkbox with its own label.',
        'The optional filter only changes the visible choices. Selected choices remain selected when the filter changes.',
        'If a focused choice disappears or becomes disabled, focus moves to an available choice or the named group. An empty required group can receive focus and describe its error.',
      ],
    },
  ),
  't-skeleton': {
    purpose: 'Reserve space while content is loading.',
    usage: [
      'Use shape="text", "circle", or "rectangle". Set --t-skeleton-width and --t-skeleton-height to match expected content.',
      'animated is optional and obeys motion preferences. Replace placeholders when real content arrives.',
    ],
    accessibility: [
      'The placeholder is decorative. Put aria-busy on the content region and supply a loading status when needed.',
    ],
    example: {
      props: { shape: 'text', animated: true },
      attrs: { style: '--t-skeleton-width: 80%; --t-skeleton-height: 1.5rem' },
    },
  },
  't-spinner': {
    purpose: 'Indicate work with an unknown completion time.',
    usage: [
      'Choose among ten modern and terminal types. The ring remains the default.',
      'Set size to small, medium, or large. The arrow supports six or eight fixed positions.',
    ],
    accessibility: [
      'Use a task-specific label. Shapes are hidden from assistive technology and keep one stable status message.',
      'Every type keeps a visible static shape when motion is disabled.',
    ],
    example: { props: { type: 'pixels', label: 'Loading archive', size: 'large' } },
    guide: 'spinners',
  },
  't-split-pane': {
    purpose: 'Let users divide space between two related regions.',
    usage: [
      'Supply primary and secondary slots. size is the primary pane percentage, bounded by min and max.',
      'Horizontal panes stack below stackAt CSS pixels. Set stackAt=0 to disable that behavior.',
      'Set --t-split-height on an ancestor or host to size the inner layout. It defaults to 360px with a 120px minimum; the panes remain scrollable.',
      'Set min=0 to allow the primary pane to collapse fully. Set max=100 to allow the secondary pane to collapse fully.',
    ],
    accessibility: [
      'The separator supports arrows, Home/End, and Shift for a larger step. Enter moves the primary pane to its minimum size or restores its previous size. If it starts at the minimum, Enter opens it at the midpoint.',
      'Name both panes. The separator uses the primary pane name unless you set label; keep an explicit label aligned with that pane.',
      'Collapsing focused content moves focus to the separator, or to the surviving pane when resizing is disabled. Recovery follows nested wrappers, slots, and open shadow roots. Changes preserve focus outside the collapsed pane.',
    ],
    example: {
      props: {
        size: 40,
        min: 0,
        max: 100,
        primaryLabel: 'Record list',
        secondaryLabel: 'Record details',
      },
      attrs: { style: '--t-split-height: 240px' },
      children: [
        {
          tag: 'section',
          attrs: { slot: 'primary' },
          children: [
            { tag: 'p', children: ['Atmospheric survey'] },
            { tag: 'div', children: [{ tag: 't-button', children: ['Open survey'] }] },
          ],
        },
        {
          tag: 'section',
          attrs: { slot: 'secondary' },
          children: [
            { tag: 'p', children: ['Survey details and metadata.'] },
            { tag: 'div', children: [{ tag: 't-button', children: ['Inspect metadata'] }] },
          ],
        },
      ],
    },
    event: {
      name: 't-change',
      read: 'detail.size',
      description:
        'Committed size, orientation, and source are in detail. t-input reports intermediate resizing.',
    },
  },
  't-stack': {
    purpose: 'Arrange content in a row or column with shared spacing.',
    usage: [
      'Use direction="row|column", align="start|center|end|stretch", and justify="start|center|end|between". Set wrap for multiple lines. Use --t-stack-gap to customize spacing.',
      'Place any content in the default slot. A stack adds layout, not application semantics.',
    ],
    accessibility: [
      'Keep reading order and keyboard order aligned. Allow wrapping for narrow layouts.',
    ],
    example: {
      props: { direction: 'row', wrap: true },
      children: [
        { tag: 't-button', children: ['Initialize'] },
        { tag: 't-button', props: { variant: 'secondary' }, children: ['Settings'] },
      ],
    },
  },
  't-steps': {
    purpose: 'Navigate a multi-step task with visible state.',
    usage: [
      'Items use id, label, and optional description/status/disabled. value selects the current ID.',
      'Give each item a unique, stable ID. Live changes preserve the focused action by ID; unavailable actions recover to a visible step without moving outside or application-managed focus.',
      'The application owns panels, validation, and whether users can advance. Use pending, complete, or error status text.',
    ],
    accessibility: [
      'Current-step semantics and named buttons are provided. Keep validation feedback close to the relevant field.',
    ],
    example: {
      props: {
        label: 'Mission setup',
        value: 'configure',
        items: [
          { id: 'configure', label: 'Configure', status: 'pending' },
          { id: 'review', label: 'Review', status: 'pending' },
        ],
      },
    },
    event: selectEvent,
  },
  't-switch': field(
    'Turn a setting on or off.',
    { name: 'notifications', label: 'Enable notifications', checked: true },
    [
      'Uses boolean checked state. Unchecked switches are omitted from native FormData.',
      'Use a checkbox for agreement or selecting items.',
    ],
    { form: 'checked', event: checkedEvent },
  ),
  't-table': {
    purpose:
      'Read structured records with optional local filtering, sorting, paging, and selection.',
    usage: [
      'Provide columns with key, label, and optional sortable. Each key reads a plain-text row value.',
      'Give rows stable unique identifiers through rowKey. Replace arrays when data changes.',
      'Set filterable to show a search field. Query searches the displayed columns. pageSize enables local paging; page is one-based.',
      'Sorting, filtering, and paging are local. The table does not fetch data, virtualize rows, or edit cells. Set loading, emptyText, or noResultsText for those states.',
    ],
    accessibility: [
      'Use a useful caption. Native table semantics and named sorting buttons preserve relationships.',
      'Wide tables scroll horizontally instead of hiding columns. Row selection uses native checkboxes.',
      'Select all applies to the current page after filtering and sorting. Selected keys on other pages remain selected.',
    ],
    example: {
      props: {
        caption: 'Mission records',
        columns: [
          { key: 'name', label: 'Document', sortable: true },
          { key: 'status', label: 'Status' },
        ],
        rows: [
          { id: 'survey', name: 'Atmospheric survey', status: 'Ready' },
          { id: 'crew', name: 'Crew manifest', status: 'In review' },
          { id: 'nav', name: 'Navigation log', status: 'Ready' },
        ],
        rowKey: 'id',
        selectable: true,
        filterable: true,
        pageSize: 2,
      },
    },
    event: {
      name: 't-selection-change',
      read: 'detail.selectedKeys',
      description:
        'detail.selectedKeys contains selected identifiers. t-filter reports query, t-sort reports key and direction, and t-page-change reports page and pageSize.',
    },
  },
  't-tabs': {
    purpose: 'Switch among related panels within the same view.',
    usage: [
      'Supply tabs with unique id, label, and optional disabled. Each ID names the corresponding content slot.',
      'active controls the selected ID. Keyboard navigation activates the next enabled tab automatically.',
      'Set activation="manual" when a panel takes time to appear. Arrows move focus without changing the panel; Enter, Space, or click selects it.',
      'Use orientation="vertical" for a side list. The vertical list moves above its panel on narrow screens.',
    ],
    accessibility: [
      'Give the tablist a label. Horizontal tabs use Left/Right (reversed in RTL); vertical tabs use Up/Down. Home and End reach the first and last enabled tabs.',
      'In manual mode, the selected tab is the entry point when focus returns to the list. Arrow focus does not announce a new panel until activation.',
      'Only the selected panel is visible. Keep the panel content ready when selection changes automatically.',
      'If all tabs disappear or become disabled while a tab has focus, focus moves to the named container. Empty lists use a group role until tabs return. Restored choices receive focus on the selected tab. Updates leave focus outside the component unchanged and do not emit t-change.',
      'Use links for navigation to different pages.',
    ],
    example: {
      props: {
        label: 'Workspace sections',
        active: 'overview',
        tabs: [
          { id: 'overview', label: 'Overview' },
          { id: 'settings', label: 'Settings' },
        ],
      },
      children: [
        { tag: 'p', attrs: { slot: 'overview' }, children: ['Workspace overview.'] },
        { tag: 'p', attrs: { slot: 'settings' }, children: ['Workspace settings.'] },
      ],
    },
    event: {
      name: 't-change',
      read: 'detail.value',
      description: 'detail.value contains the active tab ID.',
    },
  },
  't-tags-input': field(
    'Collect a list of unique text tags.',
    { name: 'tags', label: 'Mission tags', values: ['survey', 'navigation'] },
    [
      'Enter or comma adds a tag; Backspace in an empty field removes the last tag. Duplicate and empty tags are ignored.',
      'values is a string array; value is its JSON string. FormData contains one entry per tag under name.',
      'Angular forms bind the JSON string value, not the values array. Use maxTags to limit the count.',
      'Replace values or value for external updates. Removal actions retain their tag identity. External updates do not emit input or change.',
    ],
    {
      accessibility: [
        ...fieldAccess,
        'Removing an unavailable focused action returns focus to the entry field. Disabled actions use the named selected-tag list. Outside focus and deliberate application focus changes remain unchanged.',
      ],
    },
  ),
  't-textarea': field(
    'Collect multiline text.',
    {
      name: 'notes',
      label: 'Mission notes',
      rows: 4,
      value: 'Survey the atmosphere before landing.',
    },
    [
      'Set rows for the initial height. resize controls native resizing.',
      'Use maxlength and minlength for length constraints. Preserve enough height when text is enlarged.',
    ],
  ),
  't-timeline': {
    purpose: 'Present an ordered history with visible dates and states.',
    usage: [
      'Items use id, title, and optional description/date/dateTime/status. The application controls ordering.',
      'date is visible text; dateTime is a machine-readable time. Use emptyText when there are no entries.',
    ],
    accessibility: [
      'Native ordered-list semantics preserve sequence. Keep status and dates in text rather than color alone.',
    ],
    example: {
      props: {
        label: 'Mission history',
        items: [
          { id: 'loaded', title: 'Configuration loaded', date: '09:41', status: 'Complete' },
          { id: 'ready', title: 'Awaiting command', status: 'Current' },
        ],
      },
    },
  },
  't-toast': {
    purpose: 'Announce a brief result without moving keyboard focus.',
    usage: [
      'Set message, then call show(). Notifications remain open by default. close() dismisses them programmatically.',
      'show() restarts on the next component update even when the message is unchanged. Await updateComplete before reading the rendered indicator.',
      'For optional auto-dismiss, set duration in milliseconds. countdown can be none, bar, or spinner; countdownUnit can be seconds or milliseconds.',
      'Hover, focus, and hidden pages pause the timer. Keep critical information persistent or available elsewhere.',
    ],
    accessibility: [
      'Routine messages use a polite live region. urgent requests immediate announcement.',
      'Countdown changes stay outside the live region. Motion preferences stop rotation and limit visual updates.',
    ],
    example: {
      props: { message: 'Settings saved.', variant: 'success', duration: 5000, countdown: 'bar' },
    },
    action: { label: 'Show notification', method: 'show' },
    event: {
      name: 't-close',
      read: 'detail.reason',
      description: 'detail.reason is dismiss, timeout, or programmatic.',
    },
  },
  't-toolbar': {
    purpose: 'Group related actions with a single keyboard entry point.',
    usage: [
      'Put buttons and links in the default slot. Use native separators for action groups.',
      'Actions can be inside wrappers, open shadow roots, or nested slots. Rendered slot order sets keyboard order.',
      'Handle each action with its own click handler or form behavior. The toolbar manages keyboard focus.',
      'Use orientation="vertical" for vertical navigation. Keep text fields and other composite controls outside this toolbar.',
      'Long labels wrap within the available width. Use type="button" for native actions that must not submit a surrounding form.',
    ],
    accessibility: [
      'A roving tab stop supports arrows and Home/End. Give each toolbar a distinct label.',
      'Keyboard navigation scrolls the full action into view immediately, including wrapped labels. Arrow navigation does not activate an action.',
      'Disabled, hidden, inert, and collapsed actions are skipped. If the focused action becomes unavailable, focus moves to an available action.',
      'An empty toolbar keeps a focusable named container. Live changes preserve focus outside the toolbar. Original tabindex values return when actions leave.',
    ],
    example: {
      props: { label: 'Archive actions' },
      children: [
        { tag: 't-button', children: ['Refresh'] },
        {
          tag: 'span',
          children: [{ tag: 't-button', props: { variant: 'secondary' }, children: ['Export'] }],
        },
        {
          tag: 'span',
          props: { inert: true },
          children: [{ tag: 't-button', children: ['Unavailable action'] }],
        },
        { tag: 't-button', props: { variant: 'secondary' }, children: ['Help'] },
        {
          tag: 'button',
          attrs: { type: 'button' },
          children: ['Refresh telemetry_archive_2026_09_26_observation_reports.json'],
        },
        {
          tag: 'a',
          attrs: { href: '#report' },
          children: ['Open telemetry_archive_2026_09_26_observation_reports.json'],
        },
      ],
    },
    event: {
      name: 'click',
      read: 'type',
      description:
        'Action clicks bubble through the toolbar. Handle an individual action or listen on the toolbar. Native submit buttons retain their form behavior.',
    },
  },
  't-tooltip': {
    purpose: 'Offer short optional help from a named help button.',
    usage: [
      'Set label to name the built-in trigger and message to supply the help text.',
      'Opens on hover, focus, or click. Placement adapts near viewport edges. Use a popover for interactive content.',
    ],
    accessibility: [
      'Escape dismisses the tooltip. Pointer movement into the help content keeps it reachable.',
      'Keep essential instructions visible next to the relevant control.',
    ],
    example: {
      props: {
        label: 'About archive storage',
        message: 'Files stay in this workspace until you export them.',
      },
    },
  },
  't-tree': {
    purpose: 'Browse a hierarchy with expandable branches.',
    usage: [
      'Items use id, label, and optional children/disabled. Use unique IDs throughout the tree.',
      'value selects one item; expandedIds controls open branches. Replace arrays to update the hierarchy.',
      'Long labels wrap. Deep hierarchies share a smaller indent step when space is limited. Set --t-tree-indent for the preferred step (20px by default).',
    ],
    accessibility: [
      'Arrows, Home/End, typeahead, and sibling expansion support keyboard browsing.',
      'Expanded children belong to nested groups. A live branch collapse returns focus to a visible ancestor without changing selection. Items moved between branches retain focus by ID.',
      'An empty hierarchy uses a named group and retains focus when items disappear. Returning items restore row focus without changing selection. Updates leave outside focus unchanged.',
      'Provide an accessible tree label. Use simpler navigation when a hierarchy is unnecessary.',
    ],
    example: {
      props: {
        label: 'Project files',
        items: [
          {
            id: 'archive',
            label: 'Archive',
            children: [{ id: 'survey', label: 'Atmospheric survey' }],
          },
        ],
        expandedIds: ['archive'],
      },
      attrs: { style: '--t-tree-indent: 12px' },
    },
    event: selectEvent,
  },
};

// Shared slot guidance and one recipe still generate all four framework examples.
const startIcons: Record<string, string> = {
  't-button': 'check',
  't-link': 'file',
  't-badge': 'check',
  't-accordion': 'info',
  't-menu': 'more',
  't-popover': 'settings',
  't-input': 'user',
  't-password-input': 'info',
  't-select': 'folder',
  't-combobox': 'search',
};
for (const [tag, name] of Object.entries(startIcons)) {
  const guide = guides[tag];
  guide.example.children = [
    {
      tag: 't-icon',
      attrs: { slot: 'start' },
      props: { name, ...(tag === 't-badge' ? { size: 14 } : {}) },
    },
    ...(guide.example.children ?? []),
  ];
}
guides['t-number-input'].example.children = [
  { tag: 'span', attrs: { slot: 'end' }, children: ['crew'] },
];
for (const tag of [...Object.keys(startIcons), 't-number-input']) {
  const guide = guides[tag];
  const field = [
    't-input',
    't-password-input',
    't-number-input',
    't-select',
    't-combobox',
  ].includes(tag);
  guide.usage = [
    ...guide.usage,
    field
      ? 'Use start/end slots for icons, short affixes, or named actions. The control part styles the shared frame; disabled fields make their affix slots inert.'
      : 'Use start/end slots for non-interactive icons or short content beside the label. The slots follow text direction.',
  ];
  guide.accessibility = [
    ...guide.accessibility,
    field
      ? 'Keep the field label. Put essential units in label or help as well as the visual affix. Give each slotted action a name and keep value/event handling in your application.'
      : 'Keep meaningful text. Decorative t-icon children need no label. Do not nest interactive controls inside these slots.',
  ];
}
guides['t-badge'].usage.push('Content in the start slot replaces the default status dot.');
for (const tag of ['t-alert', 't-toast']) {
  const guide = guides[tag];
  guide.example.children = [
    { tag: 't-icon', attrs: { slot: 'icon' }, props: { name: 'check' } },
    ...(guide.example.children ?? []),
  ];
  guide.usage = [
    ...guide.usage,
    'Use the icon slot for a decorative status icon. Keep the message text to communicate meaning.',
  ];
}
guides['t-toast'].usage.push(
  'Use the actions slot for named actions outside the live message. Focus pauses auto-dismiss. Actions and icons are hidden when closed.',
);
