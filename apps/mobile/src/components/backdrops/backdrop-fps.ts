import { Platform } from 'react-native';

/**
 * The rate the animated backdrops redraw at. On Android every frame of a Skia
 * canvas makes the whole window redraw, so halving the frames roughly halves
 * that work. iOS draws only the canvas and keeps the display's rate.
 */
export const BACKDROP_FPS = Platform.OS === 'android' ? 30 : null;
