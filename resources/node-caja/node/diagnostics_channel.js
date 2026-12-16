// node:diagnostics_channel: Express lo mira para avisar a las herramientas de medición. En la caja no hay ninguna.
const quiet = { hasSubscribers: false, subscribe() {}, unsubscribe() {}, publish() {}, runStores: (context, fn, self, ...args) => fn.apply(self, args) };
export const channel = () => quiet;
export const tracingChannel = () => ({
    hasSubscribers: false, start: quiet, end: quiet, asyncStart: quiet, asyncEnd: quiet, error: quiet,
    traceSync: (fn, context, self, ...args) => fn.apply(self, args), tracePromise: (fn, context, self, ...args) => fn.apply(self, args),
    traceCallback: (fn, position, context, self, ...args) => fn.apply(self, args),
});
export default { channel, tracingChannel };
