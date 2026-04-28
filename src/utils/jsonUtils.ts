import JSONBig from 'json-bigint'
import * as jsonc from 'jsonc-parser'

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

const jsonBigNative = JSONBig({
  useNativeBigInt: true,
  strict: true,
})

const jsonBigString = JSONBig({
  storeAsString: true,
  strict: true,
})

const ParseErrorCodeValues = {
  InvalidSymbol: 1,
  InvalidNumberFormat: 2,
  PropertyNameExpected: 3,
  ValueExpected: 4,
  ColonExpected: 5,
  CommaExpected: 6,
  CloseBraceExpected: 7,
  CloseBracketExpected: 8,
  EndOfFileExpected: 9,
  InvalidCommentToken: 10,
  UnexpectedEndOfComment: 11,
  UnexpectedEndOfString: 12,
  UnexpectedEndOfNumber: 13,
  InvalidUnicode: 14,
  InvalidEscapeCharacter: 15,
  InvalidCharacter: 16,
} as const

const getLineAndColumn = (text: string, offset: number): { line: number; column: number } => {
  const lines = text.substring(0, offset).split('\n')
  const line = lines.length
  const column = lines[lines.length - 1].length + 1
  return { line, column }
}

const getErrorMessage = (errorCode: number): string => {
  switch (errorCode) {
    case ParseErrorCodeValues.InvalidSymbol:
      return '无效的符号'
    case ParseErrorCodeValues.InvalidNumberFormat:
      return '无效的数字格式'
    case ParseErrorCodeValues.PropertyNameExpected:
      return '缺少属性名'
    case ParseErrorCodeValues.ValueExpected:
      return '缺少值'
    case ParseErrorCodeValues.ColonExpected:
      return '缺少冒号 (:)'
    case ParseErrorCodeValues.CommaExpected:
      return '缺少逗号 (,)'
    case ParseErrorCodeValues.CloseBraceExpected:
      return '缺少右花括号 (})'
    case ParseErrorCodeValues.CloseBracketExpected:
      return '缺少右方括号 (])'
    case ParseErrorCodeValues.EndOfFileExpected:
      return 'JSON末尾存在多余内容'
    case ParseErrorCodeValues.InvalidCommentToken:
      return '无效的注释标记'
    case ParseErrorCodeValues.UnexpectedEndOfComment:
      return '注释未正确结束'
    case ParseErrorCodeValues.UnexpectedEndOfString:
      return '字符串未正确结束'
    case ParseErrorCodeValues.UnexpectedEndOfNumber:
      return '数字未正确结束'
    case ParseErrorCodeValues.InvalidUnicode:
      return '无效的Unicode转义序列'
    case ParseErrorCodeValues.InvalidEscapeCharacter:
      return '无效的转义字符'
    case ParseErrorCodeValues.InvalidCharacter:
      return '无效字符'
    default:
      return `解析错误 (错误码: ${errorCode})`
  }
}

const formatParseError = (
  error: jsonc.ParseError,
  jsonText: string
): { message: string; line: number; column: number } => {
  const { line, column } = getLineAndColumn(jsonText, error.offset)
  let message = getErrorMessage(error.error)

  if (error.error === ParseErrorCodeValues.InvalidSymbol) {
    const char = jsonText.charAt(error.offset)
    if (char) {
      message = `无效的符号: '${char}'`
    }
  }

  return { message, line, column }
}

const validateWithJsonc = (
  jsonText: string
): { valid: boolean; error?: { message: string; line: number; column: number } } => {
  const errors: jsonc.ParseError[] = []
  const options = {
    allowTrailingComma: false,
    disallowComments: true,
  }

  jsonc.parseTree(jsonText, errors, options)

  if (errors.length > 0) {
    const highPriorityErrors = [
      ParseErrorCodeValues.PropertyNameExpected,
      ParseErrorCodeValues.ValueExpected,
      ParseErrorCodeValues.ColonExpected,
      ParseErrorCodeValues.CommaExpected,
      ParseErrorCodeValues.CloseBraceExpected,
      ParseErrorCodeValues.CloseBracketExpected,
    ]

    const primaryError = errors.reduce((prev, curr) => {
      const prevSeverity = highPriorityErrors.includes(prev.error as typeof highPriorityErrors[number]) ? 10 : 5
      const currSeverity = highPriorityErrors.includes(curr.error as typeof highPriorityErrors[number]) ? 10 : 5
      return currSeverity > prevSeverity ? curr : prev
    }, errors[0])

    return {
      valid: false,
      error: formatParseError(primaryError, jsonText),
    }
  }

  return { valid: true }
}

export const validateJson = (jsonText: string): ValidationResult => {
  if (!jsonText.trim()) {
    return { valid: true }
  }

  return validateWithJsonc(jsonText)
}

export const formatJson = (jsonText: string): FormatResult => {
  if (!jsonText.trim()) {
    return { formatted: '' }
  }

  const validation = validateWithJsonc(jsonText)
  if (!validation.valid) {
    return { error: validation.error }
  }

  try {
    const parsed = jsonBigNative.parse(jsonText)
    const formatted = JSON.stringify(parsed, (_, value) => {
      if (typeof value === 'bigint') {
        return value.toString()
      }
      return value
    }, 2)
    return { formatted }
  } catch {
    try {
      const parsed = jsonBigString.parse(jsonText)
      const formatted = JSON.stringify(parsed, null, 2)
      return { formatted }
    } catch {
      return { error: { message: '无法解析JSON', line: 1, column: 1 } }
    }
  }
}

export const minifyJson = (jsonText: string): MinifyResult => {
  if (!jsonText.trim()) {
    return { minified: '' }
  }

  const validation = validateWithJsonc(jsonText)
  if (!validation.valid) {
    return { error: validation.error }
  }

  try {
    const parsed = jsonBigNative.parse(jsonText)
    const minified = JSON.stringify(parsed, (_, value) => {
      if (typeof value === 'bigint') {
        return value.toString()
      }
      return value
    })
    return { minified }
  } catch {
    try {
      const parsed = jsonBigString.parse(jsonText)
      const minified = JSON.stringify(parsed)
      return { minified }
    } catch {
      return { error: { message: '无法解析JSON', line: 1, column: 1 } }
    }
  }
}
