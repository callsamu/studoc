export interface DebouncedFunction<Args extends unknown[]> {
  (...args: Args): void;
  cancel(): void;
}

/**
 * Delays invoking `fn` until `wait` milliseconds have elapsed since the
 * most recent call. The returned function exposes `cancel()` to drop a
 * pending invocation.
 */
export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => unknown,
  wait = 300,
): DebouncedFunction<Args> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  function cancel() {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  }

  return Object.assign(
    (...args: Args) => {
      cancel();
      timer = setTimeout(() => {
        timer = undefined;
        fn(...args);
      }, wait);
    },
    { cancel },
  );
}
