import type {
  PressableRef,
  SlottablePressableProps,
  SlottableTextProps,
  SlottableViewProps,
  TextRef,
  ViewRef,
} from '~/components/primitives/types';

type RootContext = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  dismissible: boolean;
};

type RootProps = SlottableViewProps & {
  open?: boolean;
  onOpenChange?: (value: boolean) => void;
  dismissible?: boolean;
};

interface PortalProps {
  children: React.ReactNode;
}
type OverlayProps = Omit<SlottablePressableProps, 'onPress'>;
type ContentProps = SlottableViewProps;

type CloseProps = SlottablePressableProps;
type TitleProps = SlottableTextProps;
type DescriptionProps = SlottableTextProps;

type CloseRef = PressableRef;
type ContentRef = ViewRef;
type DescriptionRef = TextRef;
type OverlayRef = PressableRef;
type RootRef = ViewRef;
type TitleRef = TextRef;

export type {
  CloseProps,
  CloseRef,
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
