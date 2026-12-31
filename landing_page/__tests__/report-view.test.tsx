// A visit counts when somebody looks at the page, not when a program loads it.
import { act, render } from '@testing-library/react';
import { ReportView } from '@/components/ReportView';

let screenOn: DocumentVisibilityState;
const wait = (seconds: number) => act(() => jest.advanceTimersByTime(seconds * 1000));
beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(document, 'visibilityState', 'get').mockImplementation(() => screenOn);
  global.fetch = jest.fn(async () => ({ ok: true })) as unknown as typeof fetch;
});
afterEach(() => jest.useRealTimers());

it('reports one visit after 3 seconds on the screen', () => {
  screenOn = 'visible';
  render(<ReportView path="/lvc" source="direct" />);
  wait(2);
  screenOn = 'hidden';
  wait(60);
  expect(fetch).not.toHaveBeenCalled();
  screenOn = 'visible';
  wait(1);
  expect(fetch).toHaveBeenCalledWith('/api/view', expect.objectContaining({ method: 'POST', body: '{"path":"/lvc","source":"direct"}' }));
  wait(600);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('reports nothing for a page that is left before', () => {
  screenOn = 'visible';
  const { unmount } = render(<ReportView path="/lvc" source="direct" />);
  wait(2);
  unmount();
  wait(60);
  expect(fetch).not.toHaveBeenCalled();
});
