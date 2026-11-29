import { View } from 'react-native';
import { cn } from 'tailwind-variants';

/**
 * Small "New" marker. Decorative: the control it marks adds `common.new` to its
 * accessibility label. Pass the surface's text colour (default foreground) so
 * the dot stays visible on every theme.
 */
export function NewDot({ className }: { className?: string }) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      className={cn('size-2 rounded-full bg-foreground', className)}
    />
  );
}
