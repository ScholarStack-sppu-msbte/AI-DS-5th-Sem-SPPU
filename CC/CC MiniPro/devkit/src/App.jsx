
import { useEffect, useMemo, useState } from 'react';
import {
  Braces, Check, ChevronDown, Code2, Copy, FileJson, Fingerprint,
  Link, RefreshCw, ShieldCheck, Sparkles, Terminal, WandSparkles, Zap,
  ArrowUpRight, Activity, Command, Layers3
} from 'lucide-react';

const tools = [
  { id: 'json', name: 'JSON Formatter', description: 'Format and validate JSON', icon: FileJson, category: 'FORMAT', color: 'purple' },
  { id: 'base64', name: 'Base64 Converter', description: 'Encode or decode Base64 text', icon: Braces, category: 'CONVERT', color: 'cyan' },
  { id: 'uuid', name: 'UUID Generator', description: 'Generate unique identifiers', icon: Fingerprint, category: 'GENERATE', color: 'pink' },
  { id: 'url', name: 'URL Encoder', description: 'Encode or decode URLs', icon: Link, category: 'CONVERT', color: 'blue' },
  { id: 'sha', name: 'SHA-256 Hash', description: 'Generate a SHA-256 hash', icon: ShieldCheck, category: 'SECURITY', color: 'green' },
];

const initialInput = {
  json: '{\n  "name": "DevKit",\n  "type": "Developer Toolbox",\n  "tools": 5\n}',
  base64: 'Hello, DevKit!',
  uuid: '',
  url: 'https://example.com/search?q=developer tools',
  sha: 'DevKit',
};

function makeUUID() {
  if (crypto.randomUUID) return crypto.randomUUID();

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 3 | 8)).toString(16);
  });
}

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);

  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function App() {
  const [activeTool, setActiveTool] = useState('json');
  const [inputs, setInputs] = useState(initialInput);
  const [outputs, setOutputs] = useState({});
  const [errors, setErrors] = useState({});
  const [copied, setCopied] = useState(false);
  const [apiStatus, setApiStatus] = useState('Checking');
  const [running, setRunning] = useState(false);
  const [outputPulse, setOutputPulse] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then(r => {
        if (!r.ok) throw new Error('API unavailable');
        return r.json();
      })
      .then(data => setApiStatus(data.status === 'online' ? 'Online' : 'Unavailable'))
      .catch(() => setApiStatus('Local mode'));
  }, []);

  const selected = tools.find(t => t.id === activeTool) || tools[0];
  const SelectedIcon = selected.icon;
  const output = outputs[activeTool] || '';

  const completion = useMemo(
    () => Object.keys(outputs).filter(k => outputs[k]).length,
    [outputs]
  );

  function chooseTool(id) {
    setActiveTool(id);
    setCopied(false);
    setOutputPulse(false);
  }

  function updateInput(value) {
    setInputs(prev => ({ ...prev, [activeTool]: value }));
    setErrors(prev => ({ ...prev, [activeTool]: '' }));
  }

  async function runTool() {
    const value = inputs[activeTool] || '';

    setErrors(prev => ({ ...prev, [activeTool]: '' }));
    setRunning(true);

    try {
      let result = '';

      switch (activeTool) {
        case 'json':
          result = JSON.stringify(JSON.parse(value), null, 2);
          break;

        case 'base64':
          result = value.startsWith('base64:')
            ? decodeURIComponent(escape(atob(value.slice(7))))
            : btoa(unescape(encodeURIComponent(value)));
          break;

        case 'uuid':
          result = Array.from({ length: 5 }, () => makeUUID()).join('\n');
          break;

        case 'url':
          result = value.startsWith('decode:')
            ? decodeURIComponent(value.slice(7))
            : encodeURIComponent(value);
          break;

        case 'sha':
          result = await sha256(value);
          break;

        default:
          result = value;
      }

      setOutputs(prev => ({ ...prev, [activeTool]: result }));
      setOutputPulse(true);
      window.setTimeout(() => setOutputPulse(false), 700);
    } catch {
      setErrors(prev => ({
        ...prev,
        [activeTool]: activeTool === 'json'
          ? 'Invalid JSON. Check your brackets, commas and quotation marks.'
          : 'Could not process this input. Check the value and try again.',
      }));

      setOutputs(prev => ({ ...prev, [activeTool]: '' }));
    } finally {
      setRunning(false);
    }
  }

  async function copyOutput() {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setErrors(prev => ({
        ...prev,
        [activeTool]: 'Clipboard access failed. Select and copy the output manually.',
      }));
    }
  }

  function resetTool() {
    setInputs(prev => ({ ...prev, [activeTool]: initialInput[activeTool] }));
    setOutputs(prev => ({ ...prev, [activeTool]: '' }));
    setErrors(prev => ({ ...prev, [activeTool]: '' }));
    setCopied(false);
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grid-overlay" />
      <div className="floating-orb orb-one" />
      <div className="floating-orb orb-two" />

      <aside className="sidebar">
        <a className="brand" href="#" onClick={e => e.preventDefault()}>
          <span className="brand-mark"><Code2 size={22} /></span>
          <span>
            dev<span className="brand-accent">kit</span>
            <small>DEVELOPER TOOLBOX</small>
          </span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>

        <button className="workspace-button">
          <span className="workspace-avatar">K</span>
          <span className="workspace-copy">
            My workspace
            <small>Personal plan</small>
          </span>
          <ChevronDown size={15} />
        </button>

        <div className="sidebar-label tools-label">
          YOUR TOOLKIT <span>05</span>
        </div>

        <nav className="tool-nav">
          {tools.map((tool, index) => {
            const Icon = tool.icon;

            return (
              <button
                key={tool.id}
                className={`tool-nav-item ${activeTool === tool.id ? 'active' : ''}`}
                style={{ '--item-index': index }}
                onClick={() => chooseTool(tool.id)}
              >
                <Icon size={17} />
                <span>{tool.name}</span>
                {activeTool === tool.id && <span className="active-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Sparkles size={17} />
            <strong>A little less busywork.</strong>
            <p>Five tiny utilities. One calmer workflow. More time for the stuff that matters.</p>
            <div className="tip-glow" />
          </div>

          <div className="sidebar-user">
            <div className="user-avatar">KF</div>
            <div>
              <strong>My account</strong>
              <small>Free workspace</small>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Toolkit <span>/</span>
            <strong>{selected.name}</strong>
          </div>

          <div className="topbar-right">
            <span className="keyboard-hint">
              <kbd><Command size={10} /></kbd>
              <kbd>K</kbd> Quick tools
            </span>

            <div className="status-pill">
              <span className={`status-dot ${apiStatus === 'Online' ? 'online' : ''}`} />
              API {apiStatus}
            </div>
          </div>
        </header>

        <section className="welcome-section">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE DEVELOPER'S SIDEKICK
              <span className="eyebrow-chip"><Activity size={11} /> v1.0</span>
            </div>

            <h1>
              Less busywork.
              <br />
              <span className="gradient-text">
                More <span className="hero-outline">building.</span>
              </span>
            </h1>

            <p>
              Five useful utilities for the tiny tasks that interrupt your flow.
              <br className="desktop-break" />
              Fast, local, and ready when you are.
            </p>

            <div className="welcome-stats">
              <div className="stat-item">
                <strong>05</strong>
                <span>TOOLS</span>
              </div>

              <div className="stat-divider" />

              <div className="stat-item">
                <strong>100<span className="percent">%</span></strong>
                <span>LOCAL PROCESSING</span>
              </div>

              <div className="stat-divider" />

              <div className="stat-item stat-live">
                <span className="live-ring"><Zap size={14} /></span>
                <span>READY TO RUN</span>
              </div>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-ring ring-a" />
            <div className="hero-ring ring-b" />
            <div className="hero-ring ring-c" />
            <div className="hero-core"><Code2 size={40} /></div>
            <span className="orbit-chip chip-a"><Braces size={14} /> JSON</span>
            <span className="orbit-chip chip-b"><Fingerprint size={14} /> UUID</span>
            <span className="orbit-chip chip-c"><ShieldCheck size={14} /> SHA-256</span>
            <span className="orbit-dot dot-a" />
            <span className="orbit-dot dot-b" />
          </div>
        </section>

        <section className="workspace-grid">
          <div className="tools-panel panel-reveal" style={{ '--panel-delay': '100ms' }}>
            <div className="panel-heading">
              <div>
                <span className="panel-kicker">THE TOOLBOX</span>
                <h2>Choose your tool<span className="heading-period">.</span></h2>
              </div>

              <span className="tool-count">
                <Layers3 size={12} /> {tools.length} available
              </span>
            </div>

            <div className="tool-cards">
              {tools.map((tool, index) => {
                const Icon = tool.icon;
                const hasOutput = Boolean(outputs[tool.id]);

                return (
                  <button
                    key={tool.id}
                    className={`tool-card ${activeTool === tool.id ? 'selected' : ''} tone-${tool.color}`}
                    style={{ '--card-index': index }}
                    onClick={() => chooseTool(tool.id)}
                  >
                    <span className="card-number">0{index + 1}</span>
                    <span className="tool-card-icon"><Icon size={19} /></span>

                    <span className="tool-card-text">
                      <strong>{tool.name}</strong>
                      <small>{tool.description}</small>
                    </span>

                    <span className="tool-card-meta">
                      {hasOutput ? <Check size={14} /> : <ArrowUpRight size={15} />}
                    </span>

                    <span className="card-sheen" />
                  </button>
                );
              })}
            </div>

            <div className="toolbox-bottom">
              <div className="privacy-note">
                <ShieldCheck size={15} />
                <span>Your inputs stay in this browser. Nothing is stored.</span>
              </div>

              <div className="completion-track">
                <span style={{ width: `${completion / tools.length * 100}%` }} />
              </div>

              <div className="completion-label">
                {completion} of {tools.length} tools used this session
              </div>
            </div>
          </div>

          <div
            className="editor-panel panel-reveal"
            style={{ '--panel-delay': '220ms' }}
            key={activeTool}
          >
            <div className="editor-top-accent" />

            <div className="editor-heading">
              <div className={`editor-title-icon tone-${selected.color}`}>
                <SelectedIcon size={19} />
              </div>

              <div className="editor-title-copy">
                <div className="editor-overline">{selected.category} TOOL</div>
                <h2>{selected.name}</h2>
                <p>{selected.description}</p>
              </div>

              <span className="local-badge"><span /> LOCAL</span>
            </div>

            <div className="editor-body">
              <div className="field-heading">
                <label htmlFor="tool-input">
                  INPUT <span>/{activeTool === 'json' ? ' JSON' : activeTool === 'sha' ? ' TEXT' : ' VALUE'}</span>
                </label>

                <span className="field-indicator"><span /> EDITABLE</span>
              </div>

              <div className="input-frame">
                <div className="input-gutter">
                  <span>01</span><span>02</span><span>03</span><span>04</span><span>05</span>
                </div>

                <textarea
                  id="tool-input"
                  value={inputs[activeTool] || ''}
                  onChange={e => updateInput(e.target.value)}
                  spellCheck="false"
                  placeholder="Enter your input here..."
                />
              </div>

              {activeTool === 'base64' && (
                <p className="helper-text">
                  Decode by prefixing your input with <code>base64:</code>.
                </p>
              )}

              {activeTool === 'url' && (
                <p className="helper-text">
                  Decode by prefixing your input with <code>decode:</code>.
                </p>
              )}

              {errors[activeTool] && (
                <div className="error-message">{errors[activeTool]}</div>
              )}

              <div className="editor-actions">
                <button
                  className={`primary-button ${running ? 'is-running' : ''}`}
                  onClick={runTool}
                  disabled={running}
                >
                  {running
                    ? <RefreshCw size={15} className="spin-icon" />
                    : <WandSparkles size={16} />}
                  {running ? 'Processing' : 'Run tool'}
                  <span className="button-arrow">↗</span>
                </button>

                <button className="secondary-button" onClick={resetTool}>
                  <RefreshCw size={14} /> Reset
                </button>
              </div>

              <div className="output-heading">
                <label>OUTPUT <span>/ RESULT</span></label>
                <span className={`output-status ${output ? 'output-ready' : ''}`}>
                  <span />
                  {output ? `${output.length} CHARACTERS` : 'AWAITING INPUT'}
                </span>
              </div>

              <div className={`output-box ${output ? 'has-output' : ''} ${outputPulse ? 'output-pulse' : ''}`}>
                {output ? (
                  <pre>{output}</pre>
                ) : (
                  <div className="empty-output">
                    <div className="empty-icon"><Terminal size={18} /></div>
                    <span>Your result will appear here</span>
                    <small>Run the tool to generate output</small>
                  </div>
                )}

                {output && (
                  <button className="copy-button" onClick={copyOutput}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied!' : 'Copy result'}
                  </button>
                )}
              </div>

              <div className="editor-footnote">
                <ShieldCheck size={13} />
                <span>Processed locally in your browser</span>
                <span className="footnote-separator" />
                <span>Private by design</span>
              </div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div>
            <span className="footer-logo"><Code2 size={14} /></span>
            <strong>DevKit</strong>
            <span className="footer-muted">Built for the flow state.</span>
          </div>

          <div className="footer-right">
            <span className="footer-live" />
            All systems operational
            <span className="footer-version">v1.0.0</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
