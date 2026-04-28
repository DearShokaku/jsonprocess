import './Toolbar.css'

interface ToolbarProps {
  onValidate: () => void
  onFormat: () => void
  onMinify: () => void
  onClear: () => void
  onCopy: () => void
  copySuccess: boolean
}

const Toolbar = ({
  onValidate,
  onFormat,
  onMinify,
  onClear,
  onCopy,
  copySuccess,
}: ToolbarProps) => {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button
          className="toolbar-button primary"
          onClick={onValidate}
          title="校验 JSON 语法"
        >
          <span className="button-icon">✓</span>
          校验
        </button>
        <button
          className="toolbar-button primary"
          onClick={onFormat}
          title="格式化 JSON"
        >
          <span className="button-icon">⌨</span>
          格式化
        </button>
        <button
          className="toolbar-button"
          onClick={onMinify}
          title="压缩 JSON"
        >
          <span className="button-icon">⋮</span>
          压缩
        </button>
      </div>
      <div className="toolbar-group">
        <button
          className={`toolbar-button ${copySuccess ? 'success' : ''}`}
          onClick={onCopy}
          title="复制到剪贴板"
        >
          <span className="button-icon">{copySuccess ? '✓' : '📋'}</span>
          {copySuccess ? '已复制' : '复制'}
        </button>
        <button
          className="toolbar-button danger"
          onClick={onClear}
          title="清空编辑器"
        >
          <span className="button-icon">🗑</span>
          清空
        </button>
      </div>
    </div>
  )
}

export default Toolbar
