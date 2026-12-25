/** Server-side calls to the database give up after 25 seconds, so a stalled request shows the busy message instead of hanging the page for minutes. */
export const withTimeout: typeof fetch = (input, init) => {
  const stop = AbortSignal.timeout(25000);
  const signal = init?.signal ? AbortSignal.any([init.signal, stop]) : stop;
  return fetch(input, { ...init, signal });
};
