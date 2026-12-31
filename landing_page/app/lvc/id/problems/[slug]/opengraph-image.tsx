import { notFound } from 'next/navigation';
import { loadProblem, textOf } from '@/lib/lvc/play';
import { STRINGS } from '@/lib/lvc/strings';
import { machineImage, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const problem = await loadProblem((await params).slug);
  if (!problem) notFound();
  return machineImage(textOf(problem, 'id').title, STRINGS.id.meta.problemPicture, problem.slug);
}
