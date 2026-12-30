import { render } from '@testing-library/react';
import { Machine } from '@/components/lvc/Machine';
import { machineSvg } from '@/lib/lvc/machines';

it('draws every machine with real colours and numbers, and the same one each time', () => {
  const drawings = Array.from({ length: 400 }, (_, i) => machineSvg(`problem-${i}`));
  expect(new Set(drawings).size).toBe(36); // 6 machines in 6 paints
  for (const svg of new Set(drawings)) expect(svg).not.toMatch(/var\(|undefined|NaN/);
  expect(machineSvg('problem-7')).toBe(drawings[7]);
});

it('is hidden from screen readers', () => {
  const { container } = render(<Machine slug="robot-vacuum" className="h-14" />);
  expect(container.querySelector('svg.h-14[aria-hidden="true"] > *')).not.toBeNull();
});
