// The practice screen must be usable by keyboard and screen reader: results are announced where the player is.
import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Play } from '@/components/lvc/Play';
import type { View } from '@/lib/lvc/play';

expect.extend(toHaveNoViolations);

const view = {
  slug: 'double', title: 'Double It', difficulty: 'Easy', tags: [], statement: 'An old box gives twice `x`.\n\nWrite a function that returns the same as the box.', params: ['x'],
  examples: [{ args: [2], expected: 4 }], tries: [], maxTries: 2, run: null, code: '', turns: [], prompts: 0, maxPrompts: 10,
  submissions: [], hidden: 2, accepted: false, done: false, lazy: { passed: 1, total: 2 }, moves: 0, ai: null, starter: [3],
  hand: null, checks: [], maxChecks: 3, byHand: null,
} as unknown as View;
const answer = (body: object) => (global.fetch = jest.fn(async () => ({ ok: true, json: async () => body })) as unknown as typeof fetch);

it('puts the first move before the rules, the task and the AI, in the order you see them', () => {
  const { rerender } = render(<Play initial={view} />);
  const order = () => {
    const places = [
      screen.getByRole('heading', { level: 1 }),
      screen.getByText(/An old box gives twice/),
      screen.getByRole('heading', { name: /Try it: the first input is filled in|^Run the old system/ }),
      screen.getByRole('button', { name: /Run the old system/ }),
      screen.getByText('How to play'),
      screen.getByText(/Write a function/),
      screen.getByRole('heading', { name: 'Tests' }),
      screen.getByRole('heading', { name: /prompt the AI/i }),
    ];
    expect([...places].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))).toEqual(places);
  };
  order();
  // Nothing counts before the first move, so no counters and no "2 left".
  expect(screen.getByRole('button', { name: 'Run the old system' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Next: prompt the AI' })).toBeInTheDocument();
  expect(screen.queryByText(/Moves: /)).toBeNull();
  rerender(<Play key="moved" initial={{ ...view, tries: [{ args: [3], expected: 6 }], moves: 1 }} />);
  order();
  expect(screen.getByRole('button', { name: 'Run the old system (1 left)' })).toBeInTheDocument();
  expect(screen.getByText(/Moves: 1 · /)).toBeInTheDocument();
});

it('shows the whole statement when it has no "Write a function"', () => {
  render(<Play initial={{ ...view, statement: 'Return twice `x`.' }} />);
  expect(screen.getByText(/Return twice/)).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'The task for the AI' })).toBeNull();
});

it('announces what the old system returned and keeps the focus on the button', async () => {
  const { container } = render(<Play initial={view} />);
  answer({ ...view, tries: [{ args: [-1], expected: 0 }] });
  const button = screen.getByRole('button', { name: /Run the old system/ });
  button.focus();
  fireEvent.click(button);
  const result = await screen.findByText(/^The old system:/);
  expect(result.closest('[aria-live]')).toHaveTextContent(/^The old system: 0Change the input to test your idea, or tell the AI what you found\.$/);
  expect(screen.getByRole('link', { name: 'tell the AI' })).toHaveAttribute('href', '#prompt');
  expect(button).toHaveFocus();
  expect(await axe(container)).toHaveNoViolations();
});

it('says when the filled-in input gives something the description does not promise, and only then', async () => {
  const run = async (initial: View, args: unknown[], expected: unknown) => {
    const { unmount } = render(<Play initial={initial} />);
    answer({ ...initial, tries: [{ args, expected }], moves: 1 });
    fireEvent.change(screen.getByLabelText('x ='), { target: { value: String(args[0]) } });
    fireEvent.click(screen.getByRole('button', { name: /Run the old system/ }));
    const text = (await screen.findByText(/^The old system:/)).parentElement!.textContent;
    unmount();
    return text;
  };
  const known = { ...view, lazy: { ...view.lazy, plain: 6 } } as View;
  expect(await run(known, [3], 0)).toBe(
    'By the description: 6The old system: 0They differ: you are on to a secret rule. Change the input to test your idea, or tell the AI what you found.',
  );
  // Another input, a problem without the value, and an answer that is not odd after all.
  for (const text of [await run(known, [4], 0), await run(view, [3], 0), await run(known, [3], 6)]) expect(text).not.toMatch(/description|differ/);
});

it('does not send you back to the run box after the last run', async () => {
  render(<Play initial={{ ...view, tries: [{ args: [3], expected: 6 }], moves: 1 }} />);
  answer({ ...view, tries: [{ args: [3], expected: 6 }, { args: [4], expected: 8 }], moves: 2 });
  fireEvent.click(screen.getByRole('button', { name: /Run the old system/ }));
  expect((await screen.findByText(/^The old system:/)).parentElement).toHaveTextContent('That was your last run. Now tell the AI what you found.');
});

it('announces how the new code does, and sends one prompt for a double click', async () => {
  render(<Play initial={view} />);
  answer({ ...view, prompts: 1, code: 'f', turns: [{ prompt: 'go', reply: 'Done.' }], run: { loadError: null, results: [{ passed: true }] } });
  fireEvent.change(screen.getByLabelText(/what should the code do/), { target: { value: 'go' } });
  const send = screen.getByRole('button', { name: 'Send' });
  fireEvent.click(send);
  fireEvent.click(send);
  expect(await screen.findByText(/Its code passes 1 of 1 tests you can see/)).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
  // The next step is right there.
  expect(screen.getByRole('button', { name: /Submit to 2/ })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Example 1 ✓' }).parentElement).toHaveTextContent('2 → 4');
});

it('starts from an input that is not an example, and names the tests that fail', async () => {
  render(<Play initial={view} />);
  expect(screen.getByLabelText('x =')).toHaveValue('3');
  answer({ ...view, prompts: 1, code: 'f', turns: [{ prompt: 'go', reply: '' }], run: { loadError: null, results: [{ passed: false, output: '5' }] } });
  fireEvent.change(screen.getByLabelText(/what should the code do/), { target: { value: 'go' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(await screen.findByText('Not yet: Example 1.')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Example 1 ✗' }).parentElement).toHaveTextContent("AI's code: 5");
});

it('says what is stored and where prompts go before the first move', () => {
  render(<Play initial={view} />);
  // Next to each button that can be the first move.
  for (const name of [/Run the old system/, 'Send']) {
    const notice = within(screen.getByRole('button', { name }).parentElement!).getByText(/By playing you confirm/);
    expect(notice).toHaveTextContent(/18 or over.*random ID in a cookie.*Cloudflare/);
    expect(within(notice).getByRole('link', { name: 'privacy policy' })).toHaveAttribute('href', '/privacy');
  }
});

it('keeps the full notice until the server has recorded a move, then shows the short line', async () => {
  render(<Play initial={view} />);
  const full = () => screen.queryAllByText(/By playing you confirm/).length;
  const button = () => screen.getByRole('button', { name: /^Run the old system/ });
  // Refused by this page, refused by the server, and lost on the way.
  fireEvent.change(screen.getByLabelText('x ='), { target: { value: 'three' } });
  fireEvent.click(button());
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(full()).toBe(2);
  fireEvent.change(screen.getByLabelText('x ='), { target: { value: '3' } });
  global.fetch = jest.fn(async () => ({ ok: false, status: 400, json: async () => ({ error: 'Not that one.' }) })) as unknown as typeof fetch;
  fireEvent.click(button());
  await screen.findByText('Not that one.');
  expect(full()).toBe(2);
  global.fetch = jest.fn(async () => { throw new Error('offline'); }) as unknown as typeof fetch;
  fireEvent.click(button());
  await screen.findByText(/The connection dropped/);
  expect(full()).toBe(2);
  expect(screen.queryByText(/Don't put personal information/)).toBeNull();

  answer({ ...view, tries: [{ args: [3], expected: 6 }], moves: 1 });
  fireEvent.click(button());
  const short = await screen.findByText(/Don't put personal information in a prompt/);
  expect(full()).toBe(0);
  expect(within(short).getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
  expect(within(short).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
});

it('leads from a failed submission back to the input box', () => {
  render(<Play initial={{ ...view, code: 'f', prompts: 1, submissions: [{ passed: 1, total: 2, prompt: 1 }], moves: 2 }} />);
  expect(screen.getByRole('link', { name: 'Run more inputs' })).toHaveAttribute('href', `#${screen.getByLabelText('x =').id}`);
});

it('opens the Indonesian notice for visitors from Indonesia', () => {
  render(<Play initial={view} inIndonesia />);
  for (const notice of screen.getAllByText(/Dengan bermain, kamu menyatakan/)) expect(notice).toHaveAttribute('open');
});

it('does nothing without a prompt or code, and says what an input looks like', () => {
  render(<Play initial={view} />);
  answer(view);
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(screen.queryByRole('button', { name: /Submit to 2/ })).toBeNull();
  fireEvent.change(screen.getByLabelText('x ='), { target: { value: '"FFRF' } });
  fireEvent.click(screen.getByRole('button', { name: /Run the old system/ }));
  expect(screen.getByRole('alert')).toHaveTextContent('x must be a number, such as 2.');
  expect(fetch).not.toHaveBeenCalled();
});

it('says that the AI is empty before anyone writes a prompt', () => {
  render(<Play initial={view} aiOff />);
  expect(screen.getByText(/The AI is back at 00:00 UTC\./)).toBeInTheDocument();
  answer(view);
  fireEvent.change(screen.getByLabelText(/what should the code do/), { target: { value: 'go' } });
  fireEvent.click(screen.getByRole('button', { name: 'The AI is back at 00:00 UTC' }));
  expect(fetch).not.toHaveBeenCalled();
});

it('offers to solve by hand while the AI is off, and says only how many are right', async () => {
  const { container } = render(<Play initial={view} aiOff />);
  expect(screen.getByRole('button', { name: 'Show the 5 inputs' }).parentElement).toHaveTextContent(/By playing you confirm/);
  const open = { ...view, hand: [[1], [2], [3], [4], [5]] };
  answer(open);
  fireEvent.click(screen.getByRole('button', { name: 'Show the 5 inputs' }));
  const boxes = await screen.findAllByRole('textbox', { name: /^\d\. \d →$/ });
  expect(boxes).toHaveLength(5);
  expect(boxes[0]).toHaveFocus();
  expect(await axe(container)).toHaveNoViolations();

  boxes.forEach((box) => fireEvent.change(box, { target: { value: '7' } }));
  answer({ ...open, checks: [3], moves: 1 });
  const check = screen.getByRole('button', { name: 'Check my answers (3 left)' });
  check.focus();
  fireEvent.click(check);
  fireEvent.click(check);
  const reply = await screen.findByText('Check 1: 3 of 5 right.');
  expect(reply.closest('[aria-live]')).not.toBeNull();
  expect(check).toHaveFocus();
  // The same answers again would waste a check.
  fireEvent.click(check);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(JSON.parse((fetch as jest.Mock).mock.calls[0][1].body)).toEqual({ slug: 'double', answers: ['7', '7', '7', '7', '7'] });

  fireEvent.change(boxes[4], { target: { value: '8' } });
  answer({ ...open, checks: [3, 5], moves: 2, byHand: { moves: 2, prompts: 0 } });
  fireEvent.click(screen.getByRole('button', { name: 'Check my answers (2 left)' }));
  expect(await screen.findByRole('heading', { name: 'Solved by hand in 2 moves' })).toHaveFocus();
  expect(screen.queryByText(/An AI player/)).toBeNull();
  expect(screen.getByRole('button', { name: 'Challenge a friend' })).toBeInTheDocument();
  expect(screen.getByLabelText(/what should the code do/)).toBeInTheDocument(); // Accepted is still open
  expect(await axe(container)).toHaveNoViolations();
});

it('leads to solving by hand, not to the AI, while the AI is off', async () => {
  render(<Play initial={view} aiOff />);
  expect(screen.getByText(/Run it to find them, then solve it by hand\./)).toBeInTheDocument();
  expect(screen.queryByText(/tell the AI/)).toBeNull();
  answer({ ...view, tries: [{ args: [3], expected: 6 }], moves: 1 });
  fireEvent.click(screen.getByRole('button', { name: 'Run the old system' }));
  expect((await screen.findByText(/^The old system:/)).parentElement).toHaveTextContent('Change the input to test your idea, or solve it by hand.');
  for (const link of screen.getAllByRole('link', { name: 'solve it by hand' })) expect(link).toHaveAttribute('href', '#by-hand');
});

it('keeps the full notice when the inputs are open but no move is made', () => {
  render(<Play initial={{ ...view, hand: [[1], [2], [3], [4], [5]] } as unknown as View} aiOff />);
  expect(screen.getAllByText(/By playing you confirm/)).toHaveLength(2); // under the run button and under the check button
  expect(screen.queryByText(/Don't put personal information/)).toBeNull();
});

it.each([
  ['comes back to the page', () => fireEvent(document, new Event('visibilitychange'))],
  ['presses the button', () => fireEvent.click(screen.getByRole('button', { name: 'The AI is back at 00:00 UTC' }))],
])('lets a page left open past 00:00 UTC prompt again when the player %s', (_, wake) => {
  jest.useFakeTimers({ now: Date.parse('2027-01-04T23:59:00Z') });
  try {
    render(<Play initial={view} aiOff />);
    wake();
    expect(screen.getByRole('button', { name: 'The AI is back at 00:00 UTC' })).toBeInTheDocument();
    jest.setSystemTime(Date.parse('2027-01-05T00:01:00Z'));
    wake();
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
    expect(screen.queryByText(/solve it by hand/i)).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});

it('goes back to the AI when the server says that it is back', async () => {
  render(<Play initial={view} aiOff />);
  global.fetch = jest.fn(async () => ({ ok: false, status: 409, json: async () => ({ error: 'The AI is back.', aiOff: false }) })) as unknown as typeof fetch;
  fireEvent.click(screen.getByRole('button', { name: 'Show the 5 inputs' }));
  expect(await screen.findByRole('button', { name: 'Send' })).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('The AI is back.');
});

it('offers it too when the AI goes off while the page is open', async () => {
  render(<Play initial={view} />);
  expect(screen.queryByRole('button', { name: 'Show the 5 inputs' })).toBeNull();
  global.fetch = jest.fn(async () => ({ ok: false, status: 503, json: async () => ({ error: 'Back at 00:00 UTC.', aiOff: true }) })) as unknown as typeof fetch;
  fireEvent.change(screen.getByLabelText(/what should the code do/), { target: { value: 'go' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(await screen.findByRole('button', { name: 'Show the 5 inputs' })).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('Back at 00:00 UTC.');
  sessionStorage.clear();
});

it('moves the keyboard to the answers when another tab opened and checked them first', async () => {
  render(<Play initial={view} aiOff />);
  answer({ ...view, hand: [[1], [2], [3], [4], [5]], checks: [2], moves: 1 });
  fireEvent.click(screen.getByRole('button', { name: 'Show the 5 inputs' }));
  expect(await screen.findByRole('textbox', { name: '1. 1 →' })).toHaveFocus();
});

it('keeps the keyboard on the button after the last check, and leaves the AI open', async () => {
  const open = { ...view, hand: [[1], [2], [3], [4], [5]], checks: [1, 2], moves: 2 } as unknown as View;
  render(<Play initial={open} aiOff />);
  answer({ ...open, checks: [1, 2, 3], moves: 3 });
  screen.getAllByRole('textbox', { name: /^\d\. \d →$/ }).forEach((box) => fireEvent.change(box, { target: { value: '7' } }));
  const check = screen.getByRole('button', { name: 'Check my answers (1 left)' });
  check.focus();
  fireEvent.click(check);
  expect(await screen.findByText(/You have used your 3 checks/)).toBeInTheDocument();
  expect(check).toHaveFocus();
  expect(check).toHaveTextContent('No checks left');
});

it('keeps an unsent prompt over a reload, and never cuts a long one', () => {
  const { unmount } = render(<Play initial={view} />);
  fireEvent.change(screen.getByLabelText(/what should the code do/), { target: { value: 'a'.repeat(801) } });
  answer(view);
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(fetch).not.toHaveBeenCalled();
  expect(screen.getByText(/801 of 800 characters: shorten it/)).toBeInTheDocument();
  unmount();
  render(<Play initial={view} />);
  expect(screen.getByLabelText(/what should the code do/)).toHaveValue('a'.repeat(801));
  sessionStorage.clear();
});

it('keeps the answers by hand over a reload, until the problem is solved', async () => {
  const open = { ...view, hand: [[1], [2], [3], [4], [5]] } as unknown as View;
  const boxes = () => screen.getAllByRole('textbox', { name: /^\d\. \d →$/ });
  const { unmount } = render(<Play initial={open} aiOff />);
  boxes().forEach((box, i) => fireEvent.change(box, { target: { value: `${i}` } }));
  global.fetch = jest.fn(async () => { throw new Error('offline'); }) as unknown as typeof fetch;
  fireEvent.click(screen.getByRole('button', { name: /^Check my answers/ }));
  expect(await screen.findByText(/The connection dropped.*Your answers are kept/)).toBeInTheDocument();
  unmount();
  const again = render(<Play initial={open} aiOff />);
  expect(boxes().map((box) => (box as HTMLInputElement).value)).toEqual(['0', '1', '2', '3', '4']);
  answer({ ...open, checks: [5], byHand: { moves: 1, prompts: 0 }, moves: 1 } as unknown as View);
  fireEvent.click(screen.getByRole('button', { name: /^Check my answers/ }));
  await screen.findByRole('heading', { name: 'Solved by hand in 1 move' });
  again.unmount();
  render(<Play initial={open} aiOff />);
  expect(boxes().map((box) => (box as HTMLInputElement).value)).toEqual(['', '', '', '', '']);
});

it('does not check the same answers twice after a reload, even if the reply to the check got lost', async () => {
  const open = { ...view, hand: [[1], [2], [3], [4], [5]] } as unknown as View;
  const once = { ...open, checks: [2], moves: 1 } as unknown as View;
  const boxes = () => screen.getAllByRole('textbox', { name: /^\d\. \d →$/ });
  const check = () => screen.getByRole('button', { name: /answer/ });
  const { unmount } = render(<Play initial={open} aiOff />);
  boxes().forEach((box) => fireEvent.change(box, { target: { value: '7' } }));
  global.fetch = jest.fn(async () => { throw new Error('offline'); }) as unknown as typeof fetch;
  fireEvent.click(check());
  await screen.findByText(/The connection dropped/);
  expect(check()).toHaveTextContent('Check my answers (3 left)'); // it may not have counted
  unmount();

  const again = render(<Play initial={once} aiOff />); // it did count
  expect(check()).toHaveTextContent('Change an answer to check again');
  fireEvent.click(check());
  expect(fetch).toHaveBeenCalledTimes(1);
  fireEvent.change(boxes()[0], { target: { value: '8' } });
  answer({ ...once, checks: [2, 3], moves: 2 });
  fireEvent.click(check());
  await screen.findByText('Check 2: 3 of 5 right.');
  again.unmount();

  render(<Play initial={{ ...once, checks: [2, 3], moves: 2 }} aiOff />);
  expect(check()).toHaveTextContent('Change an answer to check again');
  sessionStorage.clear();
});

it('does not offer a prompt again that the AI already answered', () => {
  sessionStorage.setItem(`lvc-draft-${view.slug}`, ' go ');
  render(<Play initial={{ ...view, prompts: 1, moves: 1, code: 'f', turns: [{ prompt: 'go', reply: 'Done.' }] }} />);
  expect(screen.getByLabelText(/what should the code do/)).toHaveValue('');
  sessionStorage.clear();
});

it('keeps what was typed while the AI was writing', async () => {
  render(<Play initial={view} />);
  answer({ ...view, prompts: 1, code: 'f', turns: [{ prompt: 'go', reply: 'Done.' }], run: { loadError: null, results: [{ passed: true }] } });
  const box = screen.getByLabelText(/what should the code do/);
  fireEvent.change(box, { target: { value: 'go' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  fireEvent.change(box, { target: { value: 'next idea' } });
  await screen.findByText(/Its code passes 1 of 1/);
  expect(box).toHaveValue('next idea');
  sessionStorage.clear();
});

it('shows the message to copy where the browser can neither share nor copy', () => {
  window.matchMedia ??= (() => ({ matches: false })) as unknown as typeof window.matchMedia;
  render(<Play initial={{ ...view, done: true, accepted: true, moves: 3, ai: { moves: 5 } } as View} />);
  fireEvent.click(screen.getByRole('button', { name: 'Challenge a friend' }));
  expect(screen.getByRole('status')).toHaveTextContent(/Copy this message: LeetVibeCode: Double It.*beat=3/);
});

it('moves the keyboard to the result when the game ends', async () => {
  render(<Play initial={{ ...view, code: 'f', prompts: 1 }} />);
  answer({ ...view, code: 'f', prompts: 1, accepted: true, done: true, submissions: [{ passed: 2, total: 2, prompt: 1 }], moves: 2, ai: { moves: 3 } });
  fireEvent.click(screen.getByRole('button', { name: /Submit to 2/ }));
  expect(await screen.findByRole('heading', { name: 'Accepted in 2 moves' })).toHaveFocus();
  expect(screen.getByText('An AI player needed 3 moves. You beat it by 1.')).toBeInTheDocument();
});

it.each([
  [{ accepted: true, moves: 12 }, 14, 'The challenger needed 14 moves. You win by 2.'],
  [{ accepted: true, moves: 12 }, 12, 'The challenger needed 12 moves too. A draw.'],
  [{ accepted: true, moves: 12 }, 10, 'The challenger needed 10 moves. They win by 2.'],
  [{ accepted: false, moves: 20 }, 10, 'The challenger solved it in 10 moves. They win this one.'],
  [{ moves: 9, byHand: { moves: 8, prompts: 0 } }, 10, 'The challenger solved it with the AI in 10 moves, you by hand in 8. Those are two different results, so there is no winner.'],
])('compares %o with a friend who needed %i', (game, beat, text) => {
  const { rerender } = render(<Play initial={view} beat={beat} />);
  expect(screen.getByText(`A friend found this old system's secret rules in ${beat} moves. Can you do it in fewer?`)).toBeInTheDocument();
  rerender(<Play key="done" initial={{ ...view, ...game, done: true, ai: { moves: 10 } }} beat={beat} />);
  expect(screen.getByText(text)).toBeInTheDocument();
});

it.each([
  [{ accepted: true, moves: 12 }, 'The challenger solved it by hand in 10 moves, you with the AI in 12. Those are two different results, so there is no winner.'],
  [{ moves: 9, byHand: { moves: 8, prompts: 0 } }, 'The challenger needed 10 moves. You win by 2.'],
  [{ done: true, moves: 20 }, 'The challenger solved it by hand in 10 moves. They win this one.'],
])('compares %o with a friend who did it by hand', (game, text) => {
  const { rerender } = render(<Play initial={view} beat={10} beatByHand />);
  expect(screen.getByText('A friend solved this by hand in 10 moves. Can you find its secret rules too?')).toBeInTheDocument();
  rerender(<Play key="done" initial={{ ...view, done: 'accepted' in game, ...game } as View} beat={10} beatByHand />);
  expect(screen.getByText(text)).toBeInTheDocument();
});
