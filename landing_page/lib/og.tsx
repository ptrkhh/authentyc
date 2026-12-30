import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { MACHINE_BOX, machineSvg } from '@/lib/lvc/machines';

export const OG_SIZE = { width: 1200, height: 630 };

/** Social preview card: brand name over one headline, with an optional line under it. */
export function ogImage(headline: string, brand = 'Authentyc', line?: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: '#0A0A0F',
          color: '#FAFAFA',
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 700, color: '#10B981' }}>{brand}</div>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.15, marginTop: 28 }}>{headline}</div>
        {line && <div style={{ fontSize: 40, lineHeight: 1.3, marginTop: 32, color: '#A1A1AA' }}>{line}</div>}
      </div>
    ),
    OG_SIZE
  );
}

/**
 * LeetVibeCode's preview card: a big title beside the old machine of `slug`. Chats show it about 300 px wide,
 * so everything on it is large.
 */
export async function machineImage(title: string, line: string, slug: string) {
  const { x, y, width, height } = MACHINE_BOX;
  const machine = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" width="${width}" height="${height}">${machineSvg(slug)}</svg>`;
  // Two lines if the title can be at least 96 px, else three. A letter is about 0.56 of the font size wide.
  const lines = (size: number) => {
    const room = 600 / (size * 0.56);
    let count = 1;
    let used = -1;
    for (const { length } of title.split(' ')) {
      if (length > room) return Infinity;
      if (used + 1 + length > room) [count, used] = [count + 1, -1];
      used += 1 + length;
    }
    return count;
  };
  const fontSize = [112, 104, 96].find((size) => lines(size) <= 2) ?? [112, 104, 96, 88, 80, 72, 64].find((size) => lines(size) <= 3) ?? 48;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 36px 0 60px',
          background: 'radial-gradient(circle at 78% 60%, #0B3B2C 0%, #0A0A0F 58%)',
          fontFamily: 'Geist',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: '#FAFAFA',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 600 }}>
          <div style={{ fontSize: 40, color: '#34D399', letterSpacing: 0 }}>LeetVibeCode</div>
          <div style={{ fontSize, lineHeight: 1.02, marginTop: 20 }}>{title}</div>
          <div style={{ fontSize: 44, lineHeight: 1.2, marginTop: 28, color: '#D4D4DC', letterSpacing: '-0.01em' }}>{line}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a PNG */}
        <img src={`data:image/svg+xml;base64,${Buffer.from(machine).toString('base64')}`} width={492} height={560} />
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: 'Geist', weight: 800, data: await readFile(join(process.cwd(), 'app/fonts/Geist-ExtraBold.ttf')) }] }
  );
}
