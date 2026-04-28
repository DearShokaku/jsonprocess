interface ValidationResult {
  valid: boolean
  error?: { message: string; line: number; column: number }
}

interface FormatResult {
  formatted?: string
  error?: { message: string; line: number; column: number }
}

interface MinifyResult {
  minified?: string
  error?: { message: string; line: number; column: number }
}

const parseJsonError = (error: unknown, jsonText: string): { message: string; line: number; column: number } => {
  const defaultResult = { message: '无效的 JSON 格式', line: 1, column: 1 }

  if (!(error instanceof SyntaxError)) {
    return defaultResult
  }

  const message = error.message

  const positionMatch = message.match(/position (\d+)/i)
  if (positionMatch) {
    const position = parseInt(positionMatch[1], 10)
    const lines = jsonText.substring(0, position).split('\n')
    const line = lines.length
    const column = lines[lines.length - 1].length + 1
    return { message, line, column }
  }

  const lineMatch = message.match(/line (\d+)/i)
  const columnMatch = message.match(/column (\d+)/i)
  if (lineMatch && columnMatch) {
    return {
      message,
      line: parseInt(lineMatch[1], 10),
      column: parseInt(columnMatch[1], 10),
    }
  }

  return defaultResult
}

export const validateJson = (jsonText: string): ValidationResult => {
  if (!jsonText.trim()) {
    return { valid: true }
  }

  try {
    JSON.parse(jsonText)
    return { valid: true }
  } catch (error) {
    const parsedError = parseJsonError(error, jsonText)
    return { valid: false, error: parsedError }
  }
}

export const formatJson = (jsonText: string): FormatResult => {
  if (!jsonText.trim()) {
    return { formatted: '' }
  }

  try {
    const parsed = JSON.parse(jsonText)
    const formatted = JSON.stringify(parsed, null, 2)
    return { formatted }
  } catch (error) {
    const parsedError = parseJsonError(error, jsonText)
    return { error: parsedError }
  }
}

export const minifyJson = (jsonText: string): MinifyResult => {
  if (!jsonText.trim()) {
    return { minified: '' }
  }

  try {
    const parsed = JSON.parse(jsonText)
    const minified = JSON.stringify(parsed)
    return { minified }
  } catch (error) {
    const parsedError = parseJsonError(error, jsonText)
    return { error: parsedError }
  }
}
