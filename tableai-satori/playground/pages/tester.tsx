import React, { useState, useEffect, useCallback } from 'react'
import Editor from '@monaco-editor/react'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import satori from 'satori'
import toast, { Toaster } from 'react-hot-toast'

interface FontOptions {
  data: Buffer | ArrayBuffer
  name: string
  weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
  style?: 'normal' | 'italic'
  lang?: string
}

type Mode = 'playground' | 'tester' | 'image-tester'
type TesterFunction = 'satori' | 'stringLength' | 'imageRender'

const DEFAULT_JSX = `<div
  style={{
    height: '100%',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    fontSize: 24,
  }}
>
  Hello, Satori!
</div>`

const IMAGE_EXAMPLE = `<div
  style={{
    height: '100%',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  }}
>
  <img 
    src="https://via.placeholder.com/150" 
    width="150" 
    height="150"
    style={{ borderRadius: '75px' }}
  />
  <div style={{ marginTop: 20, fontSize: 24 }}>Image Example</div>
</div>`

const BACKGROUND_IMAGE_EXAMPLE = `<div
  style={{
    height: '100%',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: 'url(https://via.placeholder.com/400)',
    backgroundSize: 'cover',
  }}
>
  <div style={{ 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    color: 'white', 
    padding: 20,
    borderRadius: 10 
  }}>
    Background Image Example
  </div>
</div>`

async function loadFonts(): Promise<FontOptions[]> {
  if (typeof window === 'undefined') return []

  return [
    {
      name: 'Inter',
      data: await fetch('/inter-latin-ext-400-normal.woff').then(res => res.arrayBuffer()),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Inter',
      data: await fetch('/inter-latin-ext-700-normal.woff').then(res => res.arrayBuffer()),
      weight: 700,
      style: 'normal',
    },
  ]
}

function PlaygroundMode() {
  const [code, setCode] = useState(DEFAULT_JSX)
  const [width, setWidth] = useState(400)
  const [height, setHeight] = useState(200)
  const [result, setResult] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [fonts, setFonts] = useState<FontOptions[]>([])
  const [examples] = useState([
    { name: 'Basic', code: DEFAULT_JSX },
    { name: 'Image', code: IMAGE_EXAMPLE },
    { name: 'Background', code: BACKGROUND_IMAGE_EXAMPLE },
  ])

  useEffect(() => {
    loadFonts().then(setFonts)
  }, [])

  const handleRender = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const element = eval(code)
      const svg = await satori(element, {
        width,
        height,
        fonts,
      })
      setResult(svg)
    } catch (e: any) {
      setError(e.message)
      setResult('')
    } finally {
      setLoading(false)
    }
  }, [code, width, height, fonts])

  useEffect(() => {
    if (fonts.length > 0) {
      handleRender()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fonts])

  const handleExport = () => {
    if (!result) return
    const blob = new Blob([result], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = window.document.createElement('a')
    a.href = url
    a.download = 'satori-output.svg'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('SVG exported!')
  }

  return (
    <PanelGroup direction="horizontal">
      <Panel defaultSize={50} minSize={30}>
        <div className="editor-panel">
          <div className="editor-header">
            <span>JSX Code</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {examples.map((ex) => (
                <button
                  key={ex.name}
                  onClick={() => setCode(ex.code)}
                  style={{ fontSize: '12px', padding: '4px 8px' }}
                >
                  {ex.name}
                </button>
              ))}
              <button onClick={handleRender} disabled={loading}>
                {loading ? 'Rendering...' : 'Render'}
              </button>
            </div>
          </div>
          <div className="monaco-container">
            <Editor
              height="100%"
              defaultLanguage="javascript"
              value={code}
              onChange={(val) => setCode(val || '')}
              theme="vs-light"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: 'on',
              }}
            />
          </div>
        </div>
      </Panel>
      <PanelResizeHandle />
      <Panel defaultSize={50} minSize={30}>
        <div className="preview-panel">
          <div className="preview-header">
            <span>Preview ({width}x{height})</span>
            <button onClick={handleExport} disabled={!result}>
              Export SVG
            </button>
          </div>
          <div className="preview-controls">
            <label>
              Width:
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                min={100}
                max={1200}
              />
            </label>
            <label>
              Height:
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                min={100}
                max={1200}
              />
            </label>
          </div>
          <div className="preview-content">
            {error ? (
              <div className="error-box">
                <strong>Error:</strong>
                <pre>{error}</pre>
              </div>
            ) : result ? (
              <div
                className="svg-preview"
                dangerouslySetInnerHTML={{ __html: result }}
              />
            ) : (
              <div className="loading">Rendering...</div>
            )}
          </div>
        </div>
      </Panel>
    </PanelGroup>
  )
}

interface TestCase {
  name: string
  input: string
  expected?: string
  enabled: boolean
}

function TesterMode() {
  const [selectedFunction, setSelectedFunction] = useState<TesterFunction>('satori')
  const [testCases, setTestCases] = useState<TestCase[]>([
    { name: 'Test 1', input: 'Hello, World!', expected: '', enabled: true },
  ])
  const [results, setResults] = useState<{ [key: string]: { output: any; time: number; error?: string } }>({})

  const runTests = useCallback(async () => {
    const newResults: typeof results = {}

    for (const tc of testCases) {
      if (!tc.enabled) continue

      const start = performance.now()
      try {
        let output: any
        if (selectedFunction === 'satori') {
          const element = eval(tc.input)
          output = await satori(element, {
            width: 400,
            height: 200,
            fonts: [],
          })
        } else if (selectedFunction === 'stringLength') {
          // Simple utility function to test
          output = { length: tc.input.length, uppercase: tc.input.toUpperCase() }
        }
        newResults[tc.name] = {
          output,
          time: performance.now() - start,
        }
      } catch (e: any) {
        newResults[tc.name] = {
          output: null,
          time: performance.now() - start,
          error: e.message,
        }
      }
    }

    setResults(newResults)
  }, [testCases, selectedFunction])

  const addTestCase = () => {
    setTestCases([
      ...testCases,
      { name: `Test ${testCases.length + 1}`, input: '', expected: '', enabled: true },
    ])
  }

  const updateTestCase = (index: number, field: keyof TestCase, value: any) => {
    const updated = [...testCases]
    updated[index] = { ...updated[index], [field]: value }
    setTestCases(updated)
  }

  const removeTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index))
  }

  return (
    <PanelGroup direction="vertical">
      <Panel defaultSize={40} minSize={20}>
        <div className="tester-config">
          <div className="config-header">
            <label>
              Function:
              <select
                value={selectedFunction}
                onChange={(e) => setSelectedFunction(e.target.value as TesterFunction)}
              >
                <option value="satori">satori()</option>
                <option value="stringLength">String Utils</option>
              </select>
            </label>
            <button onClick={runTests}>Run All Tests</button>
            <button onClick={addTestCase}>Add Test Case</button>
          </div>

          <div className="test-cases">
            {testCases.map((tc, index) => (
              <div key={index} className={`test-case ${tc.enabled ? '' : 'disabled'}`}>
                <input
                  type="checkbox"
                  checked={tc.enabled}
                  onChange={(e) => updateTestCase(index, 'enabled', e.target.checked)}
                />
                <input
                  type="text"
                  placeholder="Test name"
                  value={tc.name}
                  onChange={(e) => updateTestCase(index, 'name', e.target.value)}
                  className="test-name"
                />
                <textarea
                  placeholder={selectedFunction === 'satori' ? 'JSX code...' : 'Input text...'}
                  value={tc.input}
                  onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                  className="test-input"
                />
                <button onClick={() => removeTestCase(index)} className="remove-btn">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </Panel>
      <PanelResizeHandle />
      <Panel defaultSize={60} minSize={30}>
        <div className="test-results">
          <div className="results-header">
            <span>Results</span>
            <span className="count">
              {Object.keys(results).length} test(s) run
            </span>
          </div>
          <div className="results-content">
                {Object.keys(results).length === 0 ? (
              <div className="no-results">Click &quot;Run All Tests&quot; to execute</div>
            ) : (
              <div className="results-list">
                {testCases
                  .filter((tc) => tc.enabled && results[tc.name])
                  .map((tc) => {
                    const result = results[tc.name]
                    return (
                      <div key={tc.name} className={`result-item ${result.error ? 'error' : 'success'}`}>
                        <div className="result-header">
                          <strong>{tc.name}</strong>
                          <span className="time">{result.time.toFixed(2)}ms</span>
                        </div>
                        {result.error ? (
                          <div className="result-error">{result.error}</div>
                        ) : (
                          <pre className="result-output">
                            {typeof result.output === 'string'
                              ? result.output.substring(0, 500) + (result.output.length > 500 ? '...' : '')
                              : JSON.stringify(result.output, null, 2)}
                          </pre>
                        )}
                      </div>
                    )
                  })}
              </div>
            )}
          </div>
        </div>
      </Panel>
    </PanelGroup>
  )
}

export default function Tester() {
  const [mode, setMode] = useState<Mode>('playground')

  return (
    <div className="tester-container">
      <Toaster
        toastOptions={{
          style: { fontSize: 13, borderRadius: 6 },
        }}
      />
      <nav className="tester-nav">
        <h1>Satori Function Tester</h1>
        <div className="mode-toggle">
          <button
            className={mode === 'playground' ? 'active' : ''}
            onClick={() => setMode('playground')}
          >
            Playground
          </button>
          <button
            className={mode === 'tester' ? 'active' : ''}
            onClick={() => setMode('tester')}
          >
            Function Tester
          </button>
        </div>
      </nav>
      <main className="tester-main">
        {mode === 'playground' ? <PlaygroundMode /> : <TesterMode />}
      </main>
      <style>{`
        :root {
          --deep-blue: #0A1626;
          --gold: #A88B52;
          --white: #FFFFFF;
          --light-gold: #C4A876;
        }
        
        .tester-container {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: linear-gradient(135deg, var(--white) 0%, #F8F6F3 100%);
        }
        .tester-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 32px;
          border-bottom: 2px solid var(--gold);
          background: linear-gradient(135deg, var(--deep-blue) 0%, #0D1D30 100%);
          box-shadow: 0 4px 16px rgba(10, 22, 38, 0.15);
        }
        .tester-nav h1 {
          font-size: 20px;
          font-weight: 600;
          margin: 0;
          color: var(--white);
          letter-spacing: 0.02em;
        }
        .mode-toggle {
          display: flex;
          gap: 0;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 4px;
        }
        .mode-toggle button {
          padding: 10px 24px;
          border: none;
          background: transparent;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: var(--light-gold);
          transition: all 0.2s ease;
          border-radius: 6px;
        }
        .mode-toggle button:hover {
          color: var(--gold);
          background: rgba(168, 139, 82, 0.1);
        }
        .mode-toggle button.active {
          background: var(--gold);
          color: var(--white);
          box-shadow: 0 2px 8px rgba(168, 139, 82, 0.3);
        }
        .tester-main {
          flex: 1;
          overflow: hidden;
        }
        .editor-panel, .preview-panel, .tester-config, .test-results {
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .editor-header, .preview-header, .config-header, .results-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 20px;
          background: linear-gradient(to bottom, #FAFAF9, var(--white));
          border-bottom: 2px solid var(--gold);
          font-weight: 600;
          gap: 12px;
          color: var(--deep-blue);
        }
        .editor-header button, .preview-header button {
          padding: 8px 16px;
          background: var(--gold);
          color: var(--white);
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .editor-header button:hover {
          background: var(--light-gold);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(168, 139, 82, 0.3);
        }
        .editor-header button:disabled {
          background: #ccc;
          cursor: not-allowed;
          transform: none;
        }
        .preview-controls {
          display: flex;
          gap: 20px;
          padding: 12px 20px;
          background: var(--white);
          border-bottom: 1px solid rgba(168, 139, 82, 0.2);
          flex-wrap: wrap;
        }
        .preview-controls label {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 500;
          color: var(--deep-blue);
        }
        .preview-controls input {
          padding: 6px 12px;
          border: 2px solid rgba(168, 139, 82, 0.3);
          border-radius: 6px;
          width: 90px;
          font-weight: 500;
          transition: border 0.2s ease;
        }
        .preview-controls input:focus {
          outline: none;
          border-color: var(--gold);
        }
        .monaco-container {
          flex: 1;
          overflow: hidden;
        }
        .preview-content {
          flex: 1;
          overflow: auto;
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, var(--deep-blue) 0%, #0D1D30 100%);
        }
        .svg-preview {
          max-width: 100%;
          max-height: 100%;
          border-radius: 8px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }
        .svg-preview svg {
          max-width: 100%;
          max-height: 100%;
          border-radius: 8px;
        }
        .error-box {
          color: #dc3545;
          background: var(--white);
          padding: 20px;
          border-radius: 8px;
          width: 100%;
          max-width: 600px;
          border: 2px solid #dc3545;
        }
        .error-box pre {
          margin: 12px 0 0;
          font-size: 12px;
          overflow: auto;
        }
        .loading {
          color: var(--gold);
          font-size: 16px;
        }
        .config-header {
          gap: 16px;
        }
        .config-header label {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
        }
        .config-header select {
          padding: 8px 12px;
          border: 2px solid rgba(168, 139, 82, 0.3);
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          color: var(--deep-blue);
        }
        .config-header button {
          padding: 8px 16px;
          background: var(--gold);
          color: var(--white);
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .config-header button:hover {
          background: var(--light-gold);
          transform: translateY(-1px);
        }
        .test-cases {
          flex: 1;
          overflow: auto;
          padding: 20px;
        }
        .test-case {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          padding: 16px;
          margin-bottom: 12px;
          background: var(--white);
          border-radius: 8px;
          border: 2px solid rgba(168, 139, 82, 0.2);
          transition: all 0.2s ease;
        }
        .test-case:hover {
          border-color: var(--gold);
          box-shadow: 0 4px 12px rgba(168, 139, 82, 0.15);
        }
        .test-case.disabled {
          opacity: 0.5;
        }
        .test-name {
          width: 120px;
          font-weight: 500;
        }
        .test-input {
          flex: 1;
          height: 70px;
          font-family: monospace;
          font-size: 13px;
          padding: 10px;
          border: 2px solid rgba(168, 139, 82, 0.3);
          border-radius: 6px;
          resize: vertical;
        }
        .test-input:focus {
          outline: none;
          border-color: var(--gold);
        }
        .remove-btn {
          padding: 6px 12px;
          background: #dc3545;
          color: var(--white);
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 500;
          transition: all 0.2s ease;
        }
        .remove-btn:hover {
          background: #c82333;
          transform: translateY(-1px);
        }
        .results-header .count {
          font-size: 13px;
          color: var(--gold);
          font-weight: 600;
        }
        .results-content {
          flex: 1;
          overflow: auto;
          padding: 20px;
        }
        .no-results {
          color: rgba(10, 22, 38, 0.5);
          text-align: center;
          padding: 48px;
          font-size: 15px;
        }
        .results-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .result-item {
          border: 2px solid rgba(168, 139, 82, 0.2);
          border-radius: 8px;
          overflow: hidden;
          transition: all 0.2s ease;
        }
        .result-item:hover {
          border-color: var(--gold);
          box-shadow: 0 4px 12px rgba(168, 139, 82, 0.15);
        }
        .result-item.error {
          border-color: #dc3545;
        }
        .result-header {
          display: flex;
          justify-content: space-between;
          padding: 12px 16px;
          background: linear-gradient(to bottom, #FAFAF9, var(--white));
          font-size: 14px;
          font-weight: 600;
          color: var(--deep-blue);
        }
        .result-item.error .result-header {
          background: #ffebee;
          color: #dc3545;
        }
        .time {
          color: var(--gold);
          font-size: 13px;
          font-weight: 600;
        }
        .result-error {
          padding: 16px;
          color: #dc3545;
          font-size: 13px;
          background: var(--white);
        }
        .result-output {
          margin: 0;
          padding: 16px;
          font-size: 12px;
          background: var(--white);
          overflow: auto;
          max-height: 250px;
          white-space: pre-wrap;
          word-break: break-all;
          border-top: 1px solid rgba(168, 139, 82, 0.1);
        }
      `}</style>
    </div>
  )
}