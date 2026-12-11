import { Fragment } from 'react';
import { supabaseServer } from '@/lib/supabase/server';

type Player = { nickname: string; score: number; finishedAt: string };

/** Finished challenges whose players chose a nickname, and the highest AI-alone score. Null if the database fails. */
async function load(): Promise<{ players: Player[]; aiAlone: number | null } | null> {
  const [sessions, variants] = await Promise.all([
    supabaseServer
      .from('test_sessions')
      .select('score, finished_at, developers!inner(nickname)')
      .not('score', 'is', null) // set when the challenge is finished
      .not('developers.nickname', 'is', null)
      .order('score', { ascending: false })
      .order('finished_at')
      .limit(100),
    supabaseServer.from('test_variants').select('agent_baseline').eq('active', true),
  ]);
  if (sessions.error || variants.error) {
    console.error('[leaderboard]', sessions.error ?? variants.error);
    return null;
  }
  const rows = sessions.data as unknown as { score: number; finished_at: string; developers: { nickname: string } }[];
  const baselines = variants.data.map((v) => v.agent_baseline as number | null).filter((b) => b !== null);
  return {
    players: rows.map((r) => ({ nickname: r.developers.nickname, score: r.score, finishedAt: r.finished_at })),
    aiAlone: baselines.length ? Math.max(...baselines) : null,
  };
}

const date = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const cell = 'border-b border-white/10 px-3 py-2';

/** The public LeetVibeCode leaderboard. AI alone is a row of its own, so players see whether they beat it. */
export async function Leaderboard() {
  const data = await load();
  if (!data) {
    return (
      <>
        <h2 id="leaderboard" className="font-display text-3xl font-semibold">Leaderboard</h2>
        <p className="mt-4 text-muted-foreground">The leaderboard is not available right now. Try again later.</p>
      </>
    );
  }
  const { players, aiAlone } = data;
  // Ties share a rank. The AI row goes above every player who does not beat it.
  const ranks = players.map((p) => players.findIndex((q) => q.score === p.score) + 1);
  const aiAt = aiAlone === null ? -1 : players.findIndex((p) => p.score <= aiAlone);
  const aiRow = aiAlone !== null && (
    <tr className="bg-brand-primary/10">
      <td className={cell}>–</td>
      <td className={cell}>AI alone: Claude Sonnet 5.5 as a coding agent, same runs and time (December 2026)</td>
      <td className={`${cell} tabular-nums`}>{aiAlone}</td>
      <td className={cell} />
    </tr>
  );

  return (
    <>
      <h2 id="leaderboard" className="font-display text-3xl font-semibold">Leaderboard</h2>
      <p className="mt-4 text-muted-foreground">
        Everyone who finished a challenge and chose to show their score under a nickname. Scores are out of 100.
      </p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full max-w-3xl text-left text-sm">
          <thead>
            <tr className="text-muted-foreground">
              <th scope="col" className={cell}>Rank</th>
              <th scope="col" className={cell}>Player</th>
              <th scope="col" className={cell}>Score</th>
              <th scope="col" className={cell}>Date</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p, i) => (
              <Fragment key={p.nickname}>
                {i === aiAt && aiRow}
                <tr>
                  <td className={`${cell} tabular-nums`}>{ranks[i]}</td>
                  <td className={cell}>{p.nickname}</td>
                  <td className={`${cell} tabular-nums`}>{p.score}</td>
                  <td className={cell}>{date(p.finishedAt)}</td>
                </tr>
              </Fragment>
            ))}
            {aiAt === -1 && aiRow}
          </tbody>
        </table>
      </div>
      {players.length === 0 && (
        <p className="mt-4 text-muted-foreground">No one is on the leaderboard yet. Take the challenge and be the first.</p>
      )}
    </>
  );
}
