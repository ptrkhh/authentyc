import { notFound } from 'next/navigation';
import { loadProblem } from '@/lib/lvc/play';
import { machineImage, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const problem = await loadProblem((await params).slug);
  if (!problem) notFound();
  return machineImage(problem.title, 'An old system with secret rules. Can you find them?', problem.slug);
}
