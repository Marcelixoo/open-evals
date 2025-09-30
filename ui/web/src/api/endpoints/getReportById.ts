import { supabase } from '@/api/client/supabaseClient';
import { toReport } from '@/api/client/mappers';

import { type Report } from '@/types/models';

export const getReportById = async (reportId: number): Promise<{ report: Report }> => {
  const result = await supabase.from('report').select('*').eq('id', reportId).single();

  if (result.error) {
    throw new Error(`Error fetching report with ID ${reportId}: ${result.error.message}`);
  }

  if (!result.data) {
    throw new Error(`No report found with ID ${reportId}`);
  }

  return { report: toReport(result.data) };
};
