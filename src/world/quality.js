const GOOD = 50; // Frames per second from which nothing needs to change.
const WARM_UP = 3; // Seconds to wait: islands surface and shaders compile.
const WINDOW = 1.5; // Seconds per measure.
const GAIN = 1.08; // A lower setting must bring at least this to be kept.

/**
 * Lowers the settings of the world when a device struggles, in the order given.
 * `knobs` is a list of { values, set }: `values` goes from the best to the lightest.
 * A step that does not help is undone (a phone saving its battery stays at 30 whatever we do).
 */
export function createQuality(knobs) {
  const now = knobs.map(({ values }) => values[0]);
  let wait = WARM_UP,
    time = 0,
    frames = 0,
    knob = 0,
    step = 0,
    before = 0, // Speed before the step on trial, 0 when there is none.
    fps = 0;
  const apply = () => {
    now[knob] = knobs[knob].values[step];
    knobs[knob].set(now[knob]);
  };
  const next = () => {
    while (knob < knobs.length && step + 1 >= knobs[knob].values.length) {
      knob++;
      step = 0;
    }
    if (knob >= knobs.length) return;
    before = fps;
    step++;
    apply();
  };
  return {
    fps: () => fps,
    levels: () => now,
    /* The loop stopped for a while: that gap is not a slow frame. */
    pause() {
      time = frames = 0;
    },
    frame(dt) {
      if (wait > 0) {
        wait -= dt;
        return;
      }
      time += dt;
      frames++;
      if (time < WINDOW) return;
      fps = frames / time;
      time = frames = 0;
      if (before && fps < before * GAIN) {
        step--;
        apply();
        knob++;
        step = 0;
      }
      before = 0;
      if (fps < GOOD) next();
    },
  };
}
