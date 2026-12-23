import { View } from 'react-native';

/** One bar, in points from the start of the waveform. */
export interface WaveformBar {
  x: number;
  height: number;
  color: string;
}

/** A waveform as plain views, for phones Skia can't draw on. */
export function WaveformBars({
  bars,
  barWidth,
  height,
}: {
  bars: WaveformBar[];
  barWidth: number;
  height: number;
}) {
  return (
    // Left to right in every language, like the canvas.
    <View style={{ flex: 1, direction: 'ltr' }}>
      {bars.map((bar) => (
        <View
          key={bar.x}
          style={{
            position: 'absolute',
            left: bar.x,
            top: (height - bar.height) / 2,
            width: barWidth,
            height: bar.height,
            borderRadius: Math.min(barWidth / 2, 1.5),
            backgroundColor: bar.color,
          }}
        />
      ))}
    </View>
  );
}
