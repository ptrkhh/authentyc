import { notFound } from 'next/navigation';
import { loadProblem } from '@/lib/lvc/play';
import { ogImage, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const problem = await loadProblem((await params).slug);
  if (!problem) notFound();
  const { passed, total } = problem.lazy;
  return ogImage(problem.title, 'LeetVibeCode', `The prompt "Implement it." passes ${passed} of ${total} hidden tests. Can you do better?`);
}
