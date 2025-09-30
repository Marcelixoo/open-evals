import { supabase, type Database } from '@/api/client/supabaseClient';

export type TagFrequency =
  Database['public']['Functions']['tag_frequency_by_report']['Returns'][number];
type TagFrequencyArgs = Database['public']['Functions']['tag_frequency_by_report']['Args'];

export const getTagFrequencyByReport = async (
  reportId: number
): Promise<{ tags: TagFrequency[] }> => {
  const { data, error } = await supabase.rpc('tag_frequency_by_report', {
    report_id_input: reportId,
  } satisfies TagFrequencyArgs);

  if (error) {
    throw new Error(`Error fetching stats for report (${reportId}) – ${error.message}`);
  }

  return { tags: data ?? [] };
};
