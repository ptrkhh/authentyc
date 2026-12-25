import { ImageResponse } from 'next/og';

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
