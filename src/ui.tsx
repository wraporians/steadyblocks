import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

/* SB monogram (Suraj pick 2026-12-27): cyan top bar, interlocking blue arms,
   base follows text colour so it inverts with mode. Geometry: logo-sb assets. */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" role="img" aria-label="Steadyblocks logo">
      <path fill="#2DB4F2" d="M24 104 V60 Q24 24 60 24 H180 Q216 24 216 60 V92 Q216 104 204 104 H168 Q156 104 156 92 V76 Q156 64 144 64 H88 Q76 64 76 76 V92 H60 V104 Z" />
      <path fill="#3E84F7" d="M88 104 V88 Q88 76 100 76 H132 Q144 76 144 88 V104 H180 L216 132 V152 H168 V140 H134 Z" />
      <path fill="#3E84F7" d="M24 116 H56 V128 H82 L136 168 V184 Q136 196 124 196 H100 Q88 196 88 184 V160 H54 L24 132 Z" />
      <path fill="var(--text)" d="M24 184 Q24 168 40 168 H76 V196 Q76 208 88 208 H136 Q148 208 148 196 V164 H216 V180 Q216 216 180 216 H60 Q24 216 24 180 Z" />
    </svg>
  );
}

export function CodePanel({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="code-panel">
      <div className="code-head">
        <span>{title}</span>
        <button type="button" onClick={async () => {
          try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); }
          catch { setCopied(false); }
        }}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <pre tabIndex={0}><code>{code}</code></pre>
    </div>
  );
}

export function PreviewCode({ preview, code, codeTitle }: { preview: ReactNode; code: string; codeTitle: string }) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  return (
    <div>
      <div className="preview-tabs" role="tablist" aria-label="Preview or code">
        <button type="button" role="tab" aria-selected={tab === 'preview'} onClick={() => setTab('preview')}>Preview</button>
        <button type="button" role="tab" aria-selected={tab === 'code'} onClick={() => setTab('code')}>Code</button>
      </div>
      {tab === 'preview'
        ? <div className="preview-box" style={{ borderRadius: '0 var(--radius-surface) var(--radius-surface) var(--radius-surface)' }}>{preview}</div>
        : <CodePanel title={codeTitle} code={code} />}
    </div>
  );
}

/* ---- Token/CSS demos of Button/Input/Dialog/Tabs (library packages pre-release; not imports) ---- */

export function ButtonExamples() {
  const [loading, setLoading] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="example-row">
        <button className="btn btn-primary" type="button">Save changes</button>
        <button className="btn btn-secondary" type="button">Cancel</button>
        <button className="btn btn-ghost" type="button">Skip for now</button>
        <button className="btn btn-danger" type="button">Delete</button>
      </div>
      <div className="example-row">
        <button className="btn btn-primary btn-sm" type="button">Small</button>
        <button className="btn btn-primary" type="button">Medium</button>
        <button className="btn btn-primary btn-lg" type="button">Large</button>
        <button className="btn btn-primary" type="button" disabled>Disabled</button>
        <button className="btn btn-primary" type="button" disabled={loading} aria-busy={loading}
          onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1400); }}>
          {loading ? 'Saving…' : 'Try loading'}
        </button>
      </div>
      <p className="muted small" style={{ margin: 0 }}>
        Height and padding follow the density setting in the header. Pressed state settles 1px toward the datum.
      </p>
    </div>
  );
}

export function InputExamples() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const invalid = touched && email.length > 0 && !email.includes('@');
  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} style={{ maxWidth: 440 }}>
      <div className="field">
        <label htmlFor="ex-email">Email</label>
        <input id="ex-email" className="input" type="email" autoComplete="email" placeholder="you@company.com"
          value={email} aria-invalid={invalid || undefined}
          aria-describedby={invalid ? 'ex-email-error' : 'ex-email-hint'}
          onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(true)} />
        {invalid
          ? <span className="error" id="ex-email-error" role="alert">Enter an email with an @ sign.</span>
          : <span className="hint" id="ex-email-hint">We send the receipt here. Try typing without an @.</span>}
      </div>
      <div className="field">
        <label htmlFor="ex-name">Full name (readonly)</label>
        <input id="ex-name" className="input" defaultValue="Alex Morgan" readOnly />
      </div>
      <div className="field">
        <label htmlFor="ex-disabled">Invite code (disabled)</label>
        <input id="ex-disabled" className="input" defaultValue="Not available yet" disabled />
      </div>
      <div className="check-row">
        <input id="ex-check" type="checkbox" />
        <label htmlFor="ex-check">Email me when the first release ships</label>
      </div>
    </form>
  );
}

export function DialogExample() {
  const ref = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState('');
  return (
    <div>
      <div className="example-row">
        <button className="btn btn-primary" type="button" onClick={() => ref.current?.showModal()}>Open dialog</button>
        <span className="muted" aria-live="polite">{result}</span>
      </div>
      <dialog ref={ref} className="sb-dialog" aria-labelledby="dlg-title" aria-describedby="dlg-desc"
        onClose={() => setResult('Dialog closed. Focus returned to the button.')}>
        <div className="dialog-body">
          <h3 id="dlg-title">Delete this draft?</h3>
          <p id="dlg-desc" className="muted">The draft and its settings are removed. This cannot be undone. Press Esc to cancel.</p>
          <div className="dialog-actions">
            <button className="btn btn-secondary" type="button" onClick={() => ref.current?.close()}>Keep draft</button>
            <button className="btn btn-danger" type="button" onClick={() => { setResult('Draft deleted (demo only).'); ref.current?.close(); }}>Delete draft</button>
          </div>
        </div>
      </dialog>
      <p className="muted small" style={{ marginTop: 16 }}>
        Native dialog element: focus is trapped, Esc closes, focus returns to the trigger.
      </p>
    </div>
  );
}

const TAB_DATA = [
  { id: 'overview', label: 'Overview', body: 'Density, text size and motion are set once on the root element. Token-driven components read the same tokens.' },
  { id: 'keyboard', label: 'Keyboard', body: 'Left and right arrows move between tabs. Home and End jump to the first and last tab. Tab moves into the panel.' },
  { id: 'receipts', label: 'Receipts', body: 'Contrast ratios are computed per palette from the token source; keyboard maps cover the live-example components.' },
];

export function TabsExample() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function onKey(e: KeyboardEvent, index: number) {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (index + 1) % TAB_DATA.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + TAB_DATA.length) % TAB_DATA.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = TAB_DATA.length - 1;
    if (next !== null) { e.preventDefault(); setActive(next); refs.current[next]?.focus(); }
  }
  return (
    <div>
      <div className="tabs-list" role="tablist" aria-label="Steadyblocks summary">
        {TAB_DATA.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab"
            id={`tab-${t.id}`} aria-selected={active === i} aria-controls={`panel-${t.id}`}
            tabIndex={active === i ? 0 : -1} onClick={() => setActive(i)} onKeyDown={(e) => onKey(e, i)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="tabs-panel" role="tabpanel" id={`panel-${TAB_DATA[active].id}`} aria-labelledby={`tab-${TAB_DATA[active].id}`} tabIndex={0}>
        <p style={{ margin: 0 }}>{TAB_DATA[active].body}</p>
      </div>
    </div>
  );
}

export const RICH_EXAMPLES: Record<string, { preview: () => ReactNode; code: string; usage: string }> = {
  button: {
    preview: () => <ButtonExamples />,
    code: `import { Button } from "@steadyblocks/react";\n\n<Button variant="primary">Save changes</Button>\n<Button variant="secondary">Cancel</Button>\n<Button variant="ghost">Skip for now</Button>\n<Button variant="danger">Delete</Button>`,
    usage: `<Button variant="primary" size="md" loading={saving}>\n  Save changes\n</Button>`,
  },
  input: {
    preview: () => <InputExamples />,
    code: `import { Field, Input } from "@steadyblocks/react";\n\n<Field label="Email" hint="We send the receipt here.">\n  <Input type="email" autoComplete="email" />\n</Field>`,
    usage: `<Input type="email" invalid={Boolean(error)} aria-describedby="email-error" />`,
  },
  dialog: {
    preview: () => <DialogExample />,
    code: `import { Dialog } from "@steadyblocks/react";\n\n<Dialog>\n  <Dialog.Trigger>Open dialog</Dialog.Trigger>\n  <Dialog.Content>\n    <Dialog.Title>Delete this draft?</Dialog.Title>\n    <Dialog.Description>This cannot be undone.</Dialog.Description>\n    <Dialog.Close>Keep draft</Dialog.Close>\n  </Dialog.Content>\n</Dialog>`,
    usage: `<Dialog open={open} onOpenChange={setOpen}>…</Dialog>`,
  },
  tabs: {
    preview: () => <TabsExample />,
    code: `import { Tabs } from "@steadyblocks/react";\n\n<Tabs defaultValue="overview">\n  <Tabs.List>\n    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>\n    <Tabs.Trigger value="keyboard">Keyboard</Tabs.Trigger>\n  </Tabs.List>\n  <Tabs.Content value="overview">…</Tabs.Content>\n</Tabs>`,
    usage: `<Tabs value={tab} onValueChange={setTab}>…</Tabs>`,
  },
};
