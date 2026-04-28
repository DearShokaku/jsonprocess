import { useCallback, useEffect, useRef } from 'react'
import Editor, { OnChange, OnMount } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import './JsonEditor.css'

interface JsonEditorProps {
  value: string
  onChange: (value: string | undefined) => void
  parseError: { message: string; line: number; column: number } | null
}

const JsonEditor = ({ value, onChange, parseError }: JsonEditorProps) => {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)
  const monacoRef = useRef<typeof monaco | null>(null)

  const handleMount: OnMount = useCallback((editor, monacoInstance) => {
    editorRef.current = editor
    monacoRef.current = monacoInstance

    monacoInstance.languages.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      allowComments: true,
      schemas: [],
      enableSchemaRequest: false,
    })
  }, [])

  const handleChange: OnChange = useCallback((value) => {
    onChange(value)
  }, [onChange])

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return

    const monaco = monacoRef.current
    const model = editorRef.current.getModel()

    if (!model) return

    const markers: monaco.editor.IMarkerData[] = []

    if (parseError) {
      markers.push({
        startLineNumber: parseError.line,
        startColumn: parseError.column,
        endLineNumber: parseError.line,
        endColumn: parseError.column + 1,
        message: parseError.message,
        severity: monaco.MarkerSeverity.Error,
      })
    }

    monaco.editor.setModelMarkers(model, 'json-validator', markers)
  }, [parseError])

  return (
    <div className="json-editor">
      <Editor
        height="100%"
        defaultLanguage="json"
        theme="vs-dark"
        value={value}
        onChange={handleChange}
        onMount={handleMount}
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          trimAutoWhitespace: true,
          folding: true,
          foldingStrategy: 'indentation',
          showFoldingControls: 'always',
          foldingHighlight: true,
          foldingImportsByDefault: true,
          bracketPairColorization: { enabled: true },
          brackets: { enabled: true },
          renderLineHighlight: 'all',
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          padding: { top: 10 },
          formatOnPaste: false,
          formatOnType: false,
        }}
      />
      {parseError && (
        <div className="error-panel">
          <div className="error-header">
            <span className="error-icon">✕</span>
            <span>语法错误</span>
          </div>
          <div className="error-content">
            <p className="error-message">{parseError.message}</p>
            <p className="error-location">
              位置: 第 {parseError.line} 行, 第 {parseError.column} 列
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default JsonEditor
