import * as React from 'react';
import { cn } from 'tailwind-variants';
import { TextClassContext } from '~/components/ui/text';
import * as ToggleGroupPrimitive from '~/components/primitives/toggle-group';

function ToggleGroup({ className, ...props }: ToggleGroupPrimitive.RootProps) {
  return (
    <ToggleGroupPrimitive.Root
      className={cn('flex flex-row items-center shadow-none gap-2 flex-wrap', className)}
      {...props}
    />
  );
}

function ToggleGroupItem({ className, ...props }: ToggleGroupPrimitive.ItemProps) {
  const { value } = ToggleGroupPrimitive.useRootContext();
  const isSelected = ToggleGroupPrimitive.utils.getIsSelected(value, props.value);

  return (
    <TextClassContext.Provider
      value={cn(
        'text-sm font-body-medium',
        isSelected ? 'text-accent-foreground' : 'text-foreground',
      )}>
      <ToggleGroupPrimitive.Item
        className={cn(
          'active:bg-accent group flex flex-row items-center justify-center gap-2 rounded-full',
          'border border-theme bg-transparent shadow-sm shadow-black/5 px-2 py-0.5',
          props.disabled && 'opacity-50',
          isSelected && 'bg-accent',
          className,
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { ToggleGroup, ToggleGroupItem };
