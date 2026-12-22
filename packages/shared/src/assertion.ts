export class AssertionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Assertion Error"
  }
}

export function assert(
  condition: unknown,
  label: string
): asserts condition {
  if (!condition) throw new AssertionError(label);
}

export function assertDefined<T>(
  value: T,
  label: string
): asserts value is NonNullable<T> {
  if (value == null) throw new AssertionError(label);
}
