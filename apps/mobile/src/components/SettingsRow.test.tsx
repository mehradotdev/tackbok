import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SettingsRow, type SettingsRowProps } from './SettingsRow';

jest.mock('react-native', () => ({ View: 'View' }));
jest.mock('~/lib/i18n', () => ({
  useTranslation: () => ({ t: (key: string) => key, isRTL: false }),
}));
jest.mock('lucide-react-native', () => ({
  ChevronLeft: 'ChevronLeft',
  ChevronRight: 'ChevronRight',
  ExternalLink: 'ExternalLink',
}));
jest.mock('~/components/ui/button', () => ({ Button: 'Button' }));
jest.mock('~/components/ui/icon', () => ({ Icon: 'Icon' }));
jest.mock('~/components/ui/text', () => ({ Text: 'Text' }));
jest.mock('~/components/ui/switch', () => ({ Switch: 'Switch' }));
jest.mock('~/components/NewMarker', () => ({ NewBadge: 'NewBadge' }));

let root: ReactTestRenderer;
afterEach(() => act(() => root?.unmount()));

function render(props: Partial<SettingsRowProps>) {
  act(() => {
    root = create(<SettingsRow label="Show borders" onPress={() => {}} {...props} />);
  });
  return root.root.findByType('Button' as never).props;
}

test('a row with checked is announced as a switch with its state', () => {
  const row = render({ checked: true, description: 'Lines between entries' });
  expect(row.role).toBe('switch');
  expect(row.accessibilityState).toEqual({ checked: true });
  expect(row.accessibilityLabel).toBe('Show borders');
  expect(row.accessibilityHint).toBe('Lines between entries');
  expect(root.root.findByType('Switch' as never).props.checked).toBe(true);
});

test("a caller's accessibility state keeps the checked state", () => {
  const row = render({ checked: false, accessibilityState: { busy: true } });
  expect(row.accessibilityState).toEqual({ busy: true, checked: false });
});

test('a new switch row says New after its label, not its description', () => {
  const row = render({ checked: false, isNew: true, description: 'Hint text' });
  expect(row.accessibilityLabel).toBe('Show borders, common.new');
});

test('a row without checked stays a plain row', () => {
  const row = render({ description: 'Details' });
  expect(row.role).toBeUndefined();
  expect(row.accessibilityState).toBeUndefined();
  expect(root.root.findAllByType('Switch' as never)).toHaveLength(0);
});

test('a row with no action of its own does not hide the control inside it', () => {
  const row = render({ onPress: undefined, rightElement: 'dropdown' });
  expect(row.accessible).toBe(false);
  expect(row.importantForAccessibility).toBe('no');
  expect(render({}).accessible).toBeUndefined();
});
