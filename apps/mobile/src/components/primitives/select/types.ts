import type {
  PositionedContentProps,
  PressableRef,
  SlottablePressableProps,
  SlottableTextProps,
  SlottableViewProps,
  TextRef,
  ViewRef,
} from '~/components/primitives/types';

type Option =
  | {
      value: string;
      label: string;
    }
  | undefined;

interface SharedRootContext {
  value: Option;
  onValueChange: (option: Option) => void;
  disabled?: boolean;
}

type RootProps = SlottableViewProps & {
  value?: Option;
  onValueChange?: (option: Option) => void;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
};

type ValueProps = SlottableTextProps & {
  placeholder: string;
};

interface PortalProps {
  children: React.ReactNode;
}

type OverlayProps = SlottablePressableProps;

type ContentProps = SlottableViewProps & PositionedContentProps;

type ItemProps = SlottablePressableProps & {
  value: string;
  label: string;
};

type TriggerProps = SlottablePressableProps;

type ItemTextProps = Omit<SlottableTextProps, 'children'>;
type ItemIndicatorProps = SlottableViewProps;
type SeparatorProps = SlottableViewProps & {
  decorative?: boolean;
};

type ContentRef = ViewRef;
type ItemRef = PressableRef;
type ItemIndicatorRef = ViewRef;
type ItemTextRef = TextRef;
type OverlayRef = PressableRef;
type RootRef = ViewRef;
type SeparatorRef = ViewRef;
type TriggerRef = PressableRef;
type ValueRef = TextRef;

export type {
  ContentProps,
  ContentRef,
  ItemIndicatorProps,
  ItemIndicatorRef,
  ItemProps,
  ItemRef,
  ItemTextProps,
  ItemTextRef,
  Option,
  OverlayProps,
  OverlayRef,
  PortalProps,
  RootProps,
  RootRef,
  SeparatorProps,
  SeparatorRef,
  SharedRootContext,
  TriggerProps,
  TriggerRef,
  ValueProps,
  ValueRef,
};
