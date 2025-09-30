import { supabase } from '@/api/client/supabaseClient';
import { toReport } from '@/api/client/mappers';

import { type Report } from '@/types/models';

/**
 * Fetches all reports from the database.
 *
 * @returns {Promise<{ reports: Report[] }>} A promise that resolves to an object containing an array of reports.
 * @throws Will throw an error if there is an issue fetching the reports.
 */
export const getAllReports = async (): Promise<{ reports: Report[] }> => {
  const result = await supabase
    .from('report')
    .select('*')
    .order('created_at', { ascending: false });

  if (result.error) {
    throw new Error(`Error fetching reports: ${result.error.message}`);
  }

  if (!result.data) {
    throw new Error(`No report found`);
  }

  return { reports: result.data.map((reportRow) => toReport(reportRow)) };
};
