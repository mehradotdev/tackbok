import { Check } from 'lucide-react-native';
import { cn } from 'tailwind-variants';
import * as CheckboxPrimitive from '~/components/primitives/checkbox';
import { Icon } from '~/components/ui/icon';

const DEFAULT_HIT_SLOP = 24;

function Checkbox({
  className,
  ...props
}: CheckboxPrimitive.RootProps & { ref?: React.Ref<CheckboxPrimitive.RootRef> }) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'border-border dark:bg-input/30 size-4 shrink-0 rounded-[4px] border shadow-sm shadow-black/5',
        'overflow-hidden',
        props.checked && 'border-primary',
        props.disabled && 'opacity-50',
        className,
      )}
      hitSlop={DEFAULT_HIT_SLOP}
      {...props}>
      <CheckboxPrimitive.Indicator className="bg-primary h-full w-full items-center justify-center">
        <Icon
          as={Check}
          size={12}
          strokeWidth={3.5}
          className="text-primary-foreground"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
