declare module 'json-bigint' {
  interface ParseOptions {
    strict?: boolean
    storeAsString?: boolean
    useNativeBigInt?: boolean
    alwaysParseAsBigInt?: boolean
    protoAction?: 'error' | 'ignore' | 'preserve'
    constructorAction?: 'error' | 'ignore' | 'preserve'
  }

  interface StringifyOptions {
    storeAsString?: boolean
    useNativeBigInt?: boolean
  }

  interface JSONBigInstance {
    parse(text: string): unknown
    stringify(
      value: unknown,
      replacer?: ((this: unknown, key: string, value: unknown) => unknown) | Array<number | string> | null,
      space?: string | number
    ): string
  }

  function JSONBig(options?: ParseOptions): JSONBigInstance

  namespace JSONBig {
    function parse(text: string): unknown
    function stringify(
      value: unknown,
      replacer?: ((this: unknown, key: string, value: unknown) => unknown) | Array<number | string> | null,
      space?: string | number
    ): string
  }

  export = JSONBig
}
