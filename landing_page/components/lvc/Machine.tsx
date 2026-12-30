import { MACHINE_BOX, machineSvg } from '@/lib/lvc/machines';

/** The old machine of a problem, the same one as in its link preview. Decoration only. Give it a height: `h-16`. */
export function Machine({ slug, className }: { slug: string; className?: string }) {
  const { x, y, width, height } = MACHINE_BOX;
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{ __html: machineSvg(slug) }}
    />
  );
}
