/**
 * The rate the animated backdrops redraw at, on both platforms. On Android
 * every frame of a Skia canvas makes the whole window redraw, so halving the
 * frames roughly halves that work. On iOS, ProMotion iPhones (Expo's prebuild
 * sets CADisableMinimumFrameDurationOnPhone) and iPads would otherwise draw
 * slow ambient motion at up to 120 Hz.
 */
export const BACKDROP_FPS = 30;

/**
 * For scenes where nothing moves fast enough to need `BACKDROP_FPS`: each step
 * stays around a pixel, or the moving part is a soft glow with no edge to step.
 * Presenting a frame costs about the same whatever it shows, so the rate is
 * most of a simple scene's cost.
 */
export const SLOW_SCENE_FPS = 15;
/** The slowest scenes: clouds or lights that shift well under a pixel a step. */
export const DRIFT_SCENE_FPS = 10;
