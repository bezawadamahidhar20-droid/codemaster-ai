import { isSupabaseConfigured, supabase } from './supabase';

export interface SolvedStats {
  total: number;
  easy: number;
  medium: number;
  hard: number;
  hasData: boolean;
}

export async function getSolvedStats(): Promise<SolvedStats> {
  const emptyStats = { total: 0, easy: 0, medium: 0, hard: 0, hasData: false };

  if (!isSupabaseConfigured) {
    return emptyStats;
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    console.warn('Could not read Supabase user:', userError.message);
    return emptyStats;
  }

  if (!userData.user) return emptyStats;

  const { data, error } = await supabase
    .from('solved_problems')
    .select('difficulty')
    .eq('user_id', userData.user.id);

  if (error) {
    console.warn('Could not load solved_problems. Create the table with user_id, problem_id, difficulty, and created_at columns:', error.message);
    return emptyStats;
  }

  const stats = data.reduce<SolvedStats>((acc, row) => {
    const difficulty = String(row.difficulty || '').toLowerCase();

    acc.total += 1;
    acc.hasData = true;

    if (difficulty === 'easy') acc.easy += 1;
    if (difficulty === 'medium') acc.medium += 1;
    if (difficulty === 'hard') acc.hard += 1;

    return acc;
  }, { ...emptyStats });

  return stats;
}

export async function getSolvedCount() {
  const stats = await getSolvedStats();
  return stats.total;
}

export async function markProblemSolved(
  problemId: string,
  difficulty: string
) {
  if (!isSupabaseConfigured) {
    console.warn('Supabase env vars missing — cannot mark problem as solved.');
    return;
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) {
    console.warn('Could not read Supabase user:', userError.message);
    return;
  }

  if (!userData.user) return;

  const { error } = await supabase
    .from('solved_problems')
    .upsert({
      user_id: userData.user.id,
      problem_id: problemId,
      difficulty,
      created_at: new Date().toISOString(),
    });

  if (error) {
    console.warn('Could not save solved problem:', error.message);
  }
}
