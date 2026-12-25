import * as React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Portal, PortalHost } from './portal';

function Field() {
  const [text, setText] = React.useState('');
  return React.createElement('field', { text, setText });
}

function App({ toast, dialog }: { toast: boolean; dialog: boolean }) {
  return (
    <>
      {dialog ? (
        <Portal name="dialog">{React.createElement('frame', null, <Field />)}</Portal>
      ) : null}
      {toast ? <Portal name="toast">{React.createElement('toast')}</Portal> : null}
      <PortalHost />
    </>
  );
}

test('a toast that ends keeps the dialog opened after it', async () => {
  let app!: ReactTestRenderer;
  const field = () => app.root.find((node) => (node.type as unknown) === 'field').props;

  await act(async () => {
    app = create(<App toast dialog={false} />);
  });
  await act(async () => app.update(<App toast dialog />));
  await act(async () => field().setText('typed'));
  await act(async () => app.update(<App toast={false} dialog />));

  expect(field().text).toBe('typed');
  await act(async () => app.unmount());
});
