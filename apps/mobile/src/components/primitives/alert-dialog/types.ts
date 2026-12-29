import type {
  PressableRef,
  SlottablePressableProps,
  SlottableTextProps,
  SlottableViewProps,
  TextRef,
  ViewRef,
} from '~/components/primitives/types';

type RootProps = {
  open?: boolean;
  onOpenChange?: (value: boolean) => void;
  dismissible?: boolean;
} & SlottableViewProps;

interface RootContext {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  dismissible: boolean;
}

interface PortalProps {
  children: React.ReactNode;
}
type OverlayProps = Omit<SlottablePressableProps, 'onPress'>;

type ContentProps = SlottableViewProps;

type CancelProps = SlottablePressableProps;
type ActionProps = SlottablePressableProps;
type TitleProps = SlottableTextProps;
type DescriptionProps = SlottableTextProps;

type ActionRef = PressableRef;
type CancelRef = PressableRef;
type ContentRef = ViewRef;
type DescriptionRef = TextRef;
type OverlayRef = PressableRef;
type RootRef = ViewRef;
type TitleRef = TextRef;

export type {
  ActionProps,
  ActionRef,
  CancelProps,
  CancelRef,
  ContentProps,
  ContentRef,
  DescriptionProps,
  DescriptionRef,
  OverlayProps,
  OverlayRef,
  PortalProps,
  RootContext,
  RootProps,
  RootRef,
  TitleProps,
  TitleRef,
};
