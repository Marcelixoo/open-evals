import { supabase } from '@/api/client/supabaseClient';

export const removeAnnotation = async (annotationId: number): Promise<void> => {
  const { error } = await supabase.from('annotation').delete().eq('id', annotationId);

  if (error) {
    throw new Error(`Error removing annotation: ${error.message}`);
  }
};
