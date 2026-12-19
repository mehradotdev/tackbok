/**
 * The rate the animated backdrops redraw at, on both platforms. On Android
 * every frame of a Skia canvas makes the whole window redraw, so halving the
 * frames roughly halves that work. On iOS, ProMotion iPhones (Expo's prebuild
 * sets CADisableMinimumFrameDurationOnPhone) and iPads would otherwise draw
 * slow ambient motion at up to 120 Hz.
 */
export const BACKDROP_FPS = 30;
