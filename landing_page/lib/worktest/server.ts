import { supabaseServer } from '@/lib/supabase/server';
import { leadIdFromToken } from './token';
import { TASK_FOR_ROLE, type Task } from './tasks';
import type { TestCase } from './judge';

export type Invite = { leadId: string; task: Task; submitted: boolean };

/** The worker behind a test link, or null if the link is fake or the worker was deleted. */
export async function findInvite(token: string): Promise<Invite | null> {
  const leadId = leadIdFromToken(token);
  if (!leadId) return null;
  const { data: lead, error } = await supabaseServer
    .from('waitlist_leads')
    .select('side, job_role')
    .eq('id', leadId)
    .maybeSingle();
  if (error) throw error;
  const task = lead?.side === 'worker' ? TASK_FOR_ROLE[lead.job_role as keyof typeof TASK_FOR_ROLE] : undefined;
  if (!task) return null;
  const { count, error: countError } = await supabaseServer
    .from('work_samples')
    .select('id', { count: 'exact', head: true })
    .eq('waitlist_lead_id', leadId);
  if (countError) throw countError;
  return { leadId, task, submitted: (count ?? 0) > 0 };
}

/** Test cases for a coding task. Only the submit route may ask for the hidden ones. */
export async function getTestCases(taskId: string, withHidden: boolean) {
  const { data, error } = await supabaseServer
    .from('work_tests')
    .select(withHidden ? 'fn_name, examples, hidden' : 'fn_name, examples')
    .eq('task_id', taskId)
    .single();
  if (error) throw error;
  const row = data as unknown as { fn_name: string; examples: TestCase[]; hidden?: TestCase[] };
  return { fnName: row.fn_name, examples: row.examples, hidden: row.hidden ?? [] };
}
