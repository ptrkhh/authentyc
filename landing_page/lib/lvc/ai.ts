// The built-in AI every player shares. One OpenAI-compatible chat call per prompt, so any
// provider works: LVC_AI_BASE_URL (Cloudflare Workers AI, OpenRouter...), LVC_AI_KEY, LVC_AI_MODEL,
// and LVC_AI_PARAMS, JSON merged into the request: providers set a model's thinking differently.
// Pick a model that thinks outside its answer: one with thinking off argued with itself in code comments until it was cut off.

import type { Lang } from '@/lib/copy';

export const MAX_PROMPT_CHARS = 800;

export type Problem = { title: string; statement: string; fnName: string };
export type Turn = { prompt: string; reply: string };
export type Answer = { reply: string; code: string | null; tokens: number };

/** The free daily allowance is spent (Cloudflare error 3036); it resets at 00:00 UTC. */
export class DailyLimit extends Error {}
/** The AI answered, and was paid for, but the answer is empty or cut off. */
export class Unusable extends Error {}

/** Players describe code in words. Three or more code signals means they pasted code; "input => output" and a closing ";" are words. */
export function looksLikeCode(prompt: string): boolean {
  if (prompt.includes('```')) return true;
  const signals =
    /\([\w\s,]*\)\s*=>|===|!==|&&|\|\||\+\+|\+=|-=|\b(?:const|let|var)\s+\w+\s*=|\bfunction\s*\w*\s*\(|\b(?:for|while|if|switch)\s*\(|\.\w+\(/g;
  return (prompt.match(signals)?.length ?? 0) >= 3;
}

/** The code is the last fenced block of the reply; null when the model sent none. */
export function extractCode(text: string): string | null {
  const blocks = [...text.matchAll(/```(?:js|javascript|ts|typescript)?[^\n]*\n([\s\S]*?)```/g)];
  const code = blocks.at(-1)?.[1].trim();
  return code ? code : null;
}

const system = (p: Problem, lang: Lang) => `You are the coding assistant in LeetVibeCode. A player is solving the problem below by prompting you; they cannot type code, so you write all of it.

Write plain JavaScript: no imports, no input or output, no console. The code must define function ${p.fnName}.
Reply with at most three short sentences, then the complete code in one \`\`\`js block, short and without comments.${lang === 'id' ? "\nWrite the sentences in the language of the player's prompt." : ''}

# ${p.title}

${p.statement}`;

/** Earlier turns keep only the start of the replies' words: old code and long answers would cost tokens on every later prompt. */
export function messagesFor(problem: Problem, code: string, history: Turn[], prompt: string, lang: Lang = 'en') {
  return [
    { role: 'system', content: system(problem, lang) },
    ...history.flatMap((t) => [
      { role: 'user', content: t.prompt },
      { role: 'assistant', content: t.reply.replace(/```[\s\S]*?```/g, '[code]').trim().slice(0, 500) },
    ]),
    { role: 'user', content: `${code ? `Current code:\n\`\`\`js\n${code}\n\`\`\`\n\n` : ''}${prompt}` },
  ];
}

/** Asks twice at most when the AI is busy or slow. A bad answer is not asked again: prompts that force one would cost everyone double. */
export async function ask(...args: Parameters<typeof askOnce>): Promise<Answer> {
  try {
    return await askOnce(...args);
  } catch (error) {
    if (error instanceof DailyLimit || error instanceof Unusable) throw error;
    console.error('[lvc/ai] trying again after', error);
    return askOnce(...args);
  }
}

async function askOnce(problem: Problem, code: string, history: Turn[], prompt: string, env = process.env, lang?: Lang): Promise<Answer> {
  const res = await fetch(`${env.LVC_AI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.LVC_AI_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: env.LVC_AI_MODEL,
      messages: messagesFor(problem, code, history, prompt, lang),
      temperature: 0,
      max_tokens: 2500, // a normal answer takes under 1,000, thinking included; everyone shares the daily allowance
      ...JSON.parse(env.LVC_AI_PARAMS || '{}'),
    }),
    // Twice this is under the route's 60 seconds, with room to run the code: a function that is cut off loses the answer.
    signal: AbortSignal.timeout(22_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    // Being busy is a 429 too, but that passes in a minute.
    if (res.status === 429 && /3036|daily free allocation/.test(body)) throw new DailyLimit('The daily allowance is spent.');
    throw new Error(`The AI is unavailable (${res.status}).`);
  }
  const data = await res.json();
  const choice = data.choices?.[0];
  const reply: string = choice?.message?.content ?? '';
  const written = extractCode(reply);
  // A cut-off answer can hold an earlier draft that the model was about to replace.
  if (choice?.finish_reason === 'length' || (!written && (!reply.trim() || reply.includes('```')))) throw new Unusable('The AI sent no usable answer.');
  return { reply, code: written, tokens: data.usage?.total_tokens ?? 0 };
}
