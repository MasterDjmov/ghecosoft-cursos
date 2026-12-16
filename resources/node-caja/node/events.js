// node:events: el del paquete «events», con sus nombres (es CommonJS: los de afuera lo importan por nombre).
import EventEmitter from 'events';

export { EventEmitter };
export const { once, defaultMaxListeners } = EventEmitter;
export default EventEmitter;
