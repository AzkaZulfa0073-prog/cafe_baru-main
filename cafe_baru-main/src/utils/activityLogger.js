import { supabase } from '../supabaseClient';

export const logActivity = async ({ userName, role, action }) => {
  const { error } = await supabase.from('activity_logs').insert([
    {
      user_name: userName,
      role: role,
      action: action,
    },
  ]);
  if (error) console.error('Gagal menyimpan log:', error.message);
};

export const fetchActivityLogs = async () => {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Gagal mengambil log:', error.message);
    return [];
  }
  return data;
};