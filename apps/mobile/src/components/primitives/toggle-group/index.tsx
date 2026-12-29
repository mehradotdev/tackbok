import * as React from 'react';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import { Slot } from '~/components/primitives/slot';
import { ToggleGroupUtils } from '~/components/primitives/utils';
import type { ItemProps, ItemRef, RootProps, RootRef } from './types';

const ToggleGroupContext = React.createContext<RootProps | null>(null);
type RootComponentProps = RootProps & React.RefAttributes<RootRef>;

const Root = ({
  asChild,
  type,
  value,
  onValueChange,
  disabled = false,
  ref,
  ...viewProps
}: RootComponentProps) => {
  const Component = asChild ? Slot : View;
  return (
    <ToggleGroupContext.Provider
      value={
        {
          type,
          value,
          disabled,
          onValueChange,
        } as RootProps
      }>
      <Component
        ref={ref}
        role={type === 'single' ? 'radiogroup' : 'group'}
        {...viewProps}
      />
    </ToggleGroupContext.Provider>
  );
};

Root.displayName = 'RootToggleGroup';

function useRootContext() {
  const context = React.useContext(ToggleGroupContext);
  if (!context) {
    throw new Error(
      'ToggleGroup compound components cannot be rendered outside the ToggleGroup component',
    );
  }
  return context;
}

type ItemComponentProps = ItemProps & React.RefAttributes<ItemRef>;

const Item = ({
  asChild,
  value: itemValue,
  disabled: disabledProp = false,
  onPress: onPressProp,
  ref,
  ...props
}: ItemComponentProps) => {
  const { type, disabled, value, onValueChange } = useRootContext();

  function onPress(ev: GestureResponderEvent) {
    if (disabled || disabledProp) return;
    if (type === 'single') {
      onValueChange(ToggleGroupUtils.getNewSingleValue(value, itemValue));
    }
    if (type === 'multiple') {
      onValueChange(ToggleGroupUtils.getNewMultipleValue(value, itemValue));
    }
    onPressProp?.(ev);
  }

  const isChecked = ToggleGroupUtils.getIsSelected(value, itemValue);

  const Component = asChild ? Slot : Pressable;
  return (
    <Component
      ref={ref}
      aria-disabled={disabled}
      role={type === 'single' ? 'radio' : 'checkbox'}
      onPress={onPress}
      aria-checked={isChecked}
      disabled={(disabled || disabledProp) ?? false}
      accessibilityState={{
        disabled: (disabled || disabledProp) ?? false,
        checked: isChecked,
      }}
      {...props}
    />
  );
};

Item.displayName = 'ItemToggleGroup';

const utils = ToggleGroupUtils;

export { Item, Root, useRootContext, utils };
export type { ItemProps, ItemRef, RootProps, RootRef };
