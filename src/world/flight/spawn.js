/** The thread of the flight. Apart, because only webpack understands this address. */
export const spawn = () => new Worker(new URL('./worker.js', import.meta.url));
