import './StatusBar.css'

interface StatusBarProps {
  isValid: boolean
  isFormatted: boolean
  charCount: number
  lineCount: number
}

const StatusBar = ({ isValid, isFormatted, charCount, lineCount }: StatusBarProps) => {
  return (
    <div className="status-bar">
      <div className="status-left">
        <div className={`status-item ${isValid ? 'valid' : 'invalid'}`}>
          <span className="status-icon">{isValid ? '✓' : '✕'}</span>
          <span>{isValid ? 'JSON 有效' : 'JSON 无效'}</span>
        </div>
        {isFormatted && (
          <div className="status-item formatted">
            <span className="status-icon">⌨</span>
            <span>已格式化</span>
          </div>
        )}
      </div>
      <div className="status-right">
        <div className="status-item">
          <span className="status-label">行数:</span>
          <span>{lineCount}</span>
        </div>
        <div className="status-item">
          <span className="status-label">字符数:</span>
          <span>{charCount}</span>
        </div>
      </div>
    </div>
  )
}

export default StatusBar
