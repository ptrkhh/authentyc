/**
 * The old machines: LeetVibeCode's drawings, as SVG text, for the link previews (lib/og.tsx) and the pages
 * (components/lvc/Machine.tsx). MACHINES and ENAMEL are exported for the pictures in our posts, which are made
 * outside this app; so this file imports nothing.
 */

// The machine's own paint is e (enamel), d (its shaded side) and l (its highlight); the rest is the same on all.
const COLOURS = { ink: '#0A0A0F', bone: '#F4ECD8', green: '#34D399', s1: '#2B2B3B', s2: '#55556B', s3: '#8D8DA6' };
export const ENAMEL = [
  { e: '#E8AE2F', d: '#B9811A', l: '#FFD572' },
  { e: '#DD5B3C', d: '#A83D24', l: '#FF8F6E' },
  { e: '#5E8FC4', d: '#3F6A99', l: '#9CC3EE' },
  { e: '#D9CFB6', d: '#A3987C', l: '#FFF8E4' },
  { e: '#B07CC6', d: '#80539A', l: '#DDB2EE' },
  { e: '#EE8FA0', d: '#BC6173', l: '#FFC2CC' },
];
const [INK, BONE, GREEN, S1, S2, S3, E, D, L] = ['ink', 'bone', 'green', 's1', 's2', 's3', 'e', 'd', 'l'].map((c) => `var(--${c})`);

const circle = (x: number, y: number, r: number, fill: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, stroke: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x: number, y: number, scale: number, svg: string) => `<g transform="translate(${x} ${y}) scale(${scale})">${svg}</g>`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const gear = (x: number, y: number, r: number, fill: string, turn: number) =>
  at(x, y, r / 28, [0, 45, 90, 135].map((angle) => `<rect x="-5.6" y="-36" width="11.2" height="72" rx="2" fill="${fill}" transform="rotate(${angle + turn})"/>`).join('') + circle(0, 0, 28, fill) + circle(0, 0, 12, INK));

/** `top` stands on (0,0) and rises to about -320. `cell(i)` is the works in the body, about 100 wide, centred on (0,0). */
export const MACHINES: { top: string; cell: (i: number) => string }[] = [
  {
    // mill
    top: rect(-62, -52, 124, 52, S2) + rect(20, -52, 42, 52, S1) +
      shape('M-74,-52 L74,-52 L172,-190 L-172,-190Z', E) + shape('M22,-52 L74,-52 L172,-190 L62,-190Z', D) +
      rect(-188, -214, 376, 30, S3, 8) + rect(60, -214, 128, 30, S2, 8) +
      line('M62,-24 H150 V-96', S3, 16) + circle(150, -104, 22, BONE) +
      `<g transform="translate(-84 -246) rotate(-14)">${rect(-24, -24, 48, 48, BONE, 5)}${rect(-10, -10, 20, 20, INK)}</g>` +
      `<g transform="translate(8 -262) rotate(18)">${rect(-24, -24, 48, 48, GREEN, 5)}${circle(0, 0, 11, INK)}</g>` +
      `<g transform="translate(92 -244) rotate(-8)">${rect(-22, -22, 44, 44, BONE, 5)}${shape('M0,-11 L12,10 L-12,10Z', INK)}</g>`,
    cell: (i) => gear(-14, 8, 28, S1, i * 17) + gear(28, -24, 17, BONE, 22 + i * 17)
  },
  {
    // horn
    top: rect(-96, -40, 192, 40, S2, 8) + rect(20, -40, 76, 40, S1, 8) +
      shape('M56,-38 C118,-100 74,-168 34,-268 L-168,-136 C-66,-138 -8,-104 -2,-38Z', E) +
      shape('M56,-38 C118,-100 74,-168 34,-268 L-20,-232 C44,-150 58,-90 28,-38Z', D) +
      `<g transform="translate(-67 -202) rotate(-33.2)"><ellipse rx="122" ry="50" fill="${L}"/><ellipse rx="102" ry="36" fill="${INK}"/><ellipse cx="6" cy="8" rx="40" ry="14" fill="${D}"/></g>` +
      line('M-150,-232 A60,60 0 0 1 -112,-262', GREEN, 12) + line('M-182,-248 A98,98 0 0 1 -122,-296', GREEN, 12) + circle(66, -20, 9, GREEN),
    cell: (i) => range(5).map((k) => { const h = 26 + ((k * 7 + i * 5) % 6) * 11; return rect(-46 + k * 20, -h / 2, 11, h, k === (i * 2 + 1) % 5 ? BONE : S1, 5.5); }).join('')
  },
  {
    // clock
    top: rect(-54, -34, 108, 34, S2) + rect(18, -34, 36, 34, S1) + line('M0,-236 V-268', S3, 12) + rect(-26, -282, 52, 20, S3, 10) +
      `<g transform="rotate(-32 0 -130)">${shape('M-46,-244 A46,46 0 0 1 46,-244Z', S3)}</g><g transform="rotate(32 0 -130)">${shape('M-46,-244 A46,46 0 0 1 46,-244Z', S2)}</g>` +
      circle(0, -130, 112, E) + shape('M40,-234.6 A112,112 0 0 1 40,-25.4 A150,150 0 0 0 40,-234.6Z', D) + circle(0, -130, 84, BONE) +
      range(12).map((i) => `<rect x="-4" y="-208" width="8" height="${i % 3 ? 10 : 20}" rx="3" fill="${INK}" transform="rotate(${i * 30} 0 -130)"/>`).join('') +
      line('M0,-130 L-34,-164', INK, 13) + line('M0,-130 L46,-148', INK, 9) + line('M0,-130 L16,-78', '#10B981', 9) + circle(0, -130, 12, INK),
    cell: (i) => circle(0, 0, 40, S1) + circle(0, 0, 31, BONE) + `<g transform="rotate(${-50 + i * 67})">${line('M0,4 V-20', INK, 8)}</g>` + circle(0, 0, 6, INK)
  },
  {
    // boiler
    top: rect(48, -238, 54, 130, S2) + rect(80, -238, 22, 130, S1) + rect(38, -252, 74, 26, S3, 6) +
      circle(66, -282, 22, BONE) + circle(26, -300, 28, BONE) + circle(-26, -296, 18, BONE, 'opacity=".75"') + circle(-62, -308, 11, BONE, 'opacity=".5"') +
      shape('M-140,0 V-52 A140,128 0 0 1 140,-52 V0Z', E) + shape('M140,0 V-52 A140,128 0 0 0 52,-171 C92,-130 100,-60 96,0Z', D) +
      rect(-152, -26, 304, 26, S2, 6) + range(7).map((i) => circle(-126 + i * 42, -13, 5, INK)).join('') +
      circle(-22, -98, 52, S1) + circle(-22, -98, 41, BONE) + line('M-22,-94 L2,-118', '#DD3B2A', 9) + circle(-22, -94, 8, INK) +
      line('M-51,-86 A30,30 0 0 1 -44,-118', INK, 6) + line('M-122,-120 V-160 H-160', S3, 14) + circle(-166, -160, 14, GREEN),
    cell: (i) => line('M0,-60 V60', S1, 18) + `<g transform="rotate(${i * 26})">` + circle(0, 0, 33, 'none', `stroke="${BONE}" stroke-width="12"`) + line('M-33,0 H33 M0,-33 V33', BONE, 9) + '</g>' + circle(0, 0, 11, S1)
  },
  {
    // coil
    top: range(5).map((i) => { const w = 236 - i * 34, y = -30 - i * 27; return rect(-w / 2, y, w, 21, i % 2 ? S3 : E, 10) + rect(w * .18, y, w * .32, 21, i % 2 ? S2 : D, 10); }).join('') +
      rect(-13, -170, 26, 34, S2) + circle(0, -214, 62, E) + shape('M22,-272 A62,62 0 0 1 22,-156 A84,84 0 0 0 22,-272Z', D) + circle(-20, -236, 13, L) +
      line('M-80,-222 L-112,-246 L-122,-208 L-162,-238 L-186,-200', GREEN, 11) + line('M80,-214 L108,-184 L124,-226 L160,-192 L188,-228', GREEN, 11) + circle(-186, -186, 10, BONE) + circle(188, -244, 10, BONE),
    cell: (i) => rect(-54, -22, 108, 44, S1, 22) + range(3).map((k) => ((i + 1) >> (2 - k)) & 1 ? circle(-32 + k * 32, 0, 12, GREEN) : circle(-32 + k * 32, 0, 12, S2)).join('')
  },
  {
    // eye
    top: rect(-44, -96, 88, 96, S2) + rect(14, -96, 30, 96, S1) + rect(-60, -52, 120, 20, S3, 8) +
      line('M-90,-240 L-128,-288', S3, 10) + circle(-132, -292, 13, GREEN) + line('M90,-240 L128,-288', S3, 10) + circle(132, -292, 13, GREEN) +
      rect(-150, -254, 300, 170, E, 44) + shape('M96,-254 H106 A44,44 0 0 1 150,-210 V-128 A44,44 0 0 1 106,-84 H96Z', D) +
      circle(0, -168, 78, S1) + circle(0, -168, 64, BONE) + circle(14, -152, 37, '#10B981') + circle(18, -148, 19, INK) + circle(4, -164, 9, '#fff') +
      shape('M-65,-168 A65,65 0 0 1 65,-168 Q0,-206 -65,-168Z', D) + circle(-118, -168, 9, INK) + circle(118, -168, 9, INK),
    cell: (i) => range(9).map((k) => circle(-28 + k % 3 * 28, -28 + Math.floor(k / 3) * 28, 9, ([341, 186, 325, 198, 471][i % 5] >> k) & 1 ? INK : D)).join('') },
];

/** The same problem always gets the same machine and paint. The start number was picked so that neighbours in the list differ. */
function machineOf(slug: string) {
  let hash = 1981318;
  for (const char of slug) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const pick = (hash >>> 8) % 36;
  return { ...MACHINES[pick % 6], paint: ENAMEL[Math.floor(pick / 6)] };
}

export const MACHINE_BOX = { x: -232, y: -326, width: 464, height: 528 };

/** What goes inside an <svg> with MACHINE_BOX as its viewBox: a card goes in on the left, a question comes out on the right. */
export function machineSvg(slug: string): string {
  const { top, cell, paint } = machineOf(slug);
  const mouth = (x: number) => rect(x - 15, 14, 30, 124, S1, 7) + rect(x + (x < 0 ? -10 : 2), 24, 8, 104, S3, 4);
  const svg =
    shape('M-228,50 L-200,22 H-100 V130 H-228Z', BONE) + rect(-200, 60, 70, 11, INK, 5) + rect(-200, 82, 46, 11, INK, 5) +
    `<rect x="90" y="25" width="135" height="102" rx="12" fill="#0E2A22" stroke="${GREEN}" stroke-width="6" stroke-dasharray="15 9"/>` +
    line('M147,62 A19,19 0 1 1 174,79 Q166,84 166,92', GREEN, 12) + circle(166, 109, 7.5, GREEN) +
    top + rect(-100, 0, 200, 152, E, 16) + shape('M60,0 H84 a16,16 0 0 1 16,16 V136 a16,16 0 0 1 -16,16 H60Z', D) + at(-20, 76, 1.15, cell(2)) + mouth(-100) + mouth(100) +
    rect(-160, 150, 320, 30, S3, 6) + rect(70, 150, 90, 30, S2, 6) + rect(-138, 180, 44, 20, S2, 3) + rect(94, 180, 44, 20, S1, 3);
  // Plain colours: the preview renderer knows no CSS variables.
  const colours: Record<string, string> = { ...COLOURS, ...paint };
  return svg.replace(/var\(--(\w+)\)/g, (_, name) => colours[name]);
}
