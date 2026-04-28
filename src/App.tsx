import { useState } from 'react'
import JsonEditor from './components/JsonEditor'
import Toolbar from './components/Toolbar'
import StatusBar from './components/StatusBar'
import { validateJson, formatJson, minifyJson } from './utils/jsonUtils'
import './App.css'

function App() {
  const [jsonText, setJsonText] = useState<string>('')
  const [parseError, setParseError] = useState<{ message: string; line: number; column: number } | null>(null)
  const [isFormatted, setIsFormatted] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)

  const handleValidate = () => {
    const result = validateJson(jsonText)
    if (result.valid) {
      setParseError(null)
    } else {
      setParseError(result.error!)
    }
  }

  const handleFormat = () => {
    const result = formatJson(jsonText)
    if (result.formatted) {
      setJsonText(result.formatted)
      setParseError(null)
      setIsFormatted(true)
    } else {
      setParseError(result.error!)
    }
  }

  const handleMinify = () => {
    const result = minifyJson(jsonText)
    if (result.minified) {
      setJsonText(result.minified)
      setParseError(null)
      setIsFormatted(false)
    } else {
      setParseError(result.error!)
    }
  }

  const handleClear = () => {
    setJsonText('')
    setParseError(null)
    setIsFormatted(false)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch {
      console.error('复制失败')
    }
  }

  const handleEditorChange = (value: string | undefined) => {
    setJsonText(value || '')
    if (parseError) {
      setParseError(null)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>JSON 格式化与校验工具</h1>
        <Toolbar
          onValidate={handleValidate}
          onFormat={handleFormat}
          onMinify={handleMinify}
          onClear={handleClear}
          onCopy={handleCopy}
          copySuccess={copySuccess}
        />
      </header>
      <main className="app-main">
        <JsonEditor
          value={jsonText}
          onChange={handleEditorChange}
          parseError={parseError}
        />
      </main>
      <StatusBar
        isValid={!parseError}
        isFormatted={isFormatted}
        charCount={jsonText.length}
        lineCount={jsonText.split('\n').length}
      />
    </div>
  )
}

export default App
