import { supabase } from '../supabaseClient';

export const ACTIVITY_LABELS = {
    login: 'Login', logout: 'Logout', checkout: 'Penjualan',
    product_create: 'Tambah produk', product_update: 'Edit produk', product_delete: 'Hapus produk',
    product_activate: 'Aktifkan produk', product_deactivate: 'Nonaktifkan produk',
    expense_create: 'Tambah biaya', expense_update: 'Edit biaya', expense_delete: 'Hapus biaya',
    user_create: 'Buat akun', user_password_reset: 'Reset password', user_activate: 'Aktifkan akun',
    user_deactivate: 'Nonaktifkan akun', user_delete: 'Hapus akun', profile_update: 'Ubah profil',
    receipt_print: 'Cetak struk',
};

export async function logActivity(user, action, description, metadata = {}) {
    try {
        if (!user?.activity_token) throw new Error('Keluar lalu masuk kembali untuk mengaktifkan log');
        const { error } = await supabase.rpc('record_activity', {
            p_token: user.activity_token, p_action: action,
            p_description: description, p_metadata: metadata,
        });
        if (error) throw error;
        return true;
    } catch (error) {
        window.dispatchEvent(new CustomEvent('activity-log-error', { detail: error.message }));
        return false;
    }
}

export function localDateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getPeriodRange(period, value) {
    const [year, month, day = 1] = value.split('-').map(Number);
    const start = new Date(year, month - 1, day);
    const end = period === 'day' ? new Date(year, month - 1, day + 1) : new Date(year, month, 1);
    return { start, end };
}

export function summarizeSales(orders, start, end) {
    const rows = new Map();
    for (const order of orders) {
        const date = new Date(order.created_at);
        if (!(date >= start && date < end) || ['cancelled', 'canceled', 'void', 'pending'].includes(order.status)) continue;
        const key = localDateKey(date);
        const row = rows.get(key) || { date: key, count: 0, total: 0 };
        row.count += 1;
        row.total += Number(order.total ?? order.total_amount ?? 0);
        rows.set(key, row);
    }
    const days = [...rows.values()].sort((a, b) => b.date.localeCompare(a.date));
    return { days, count: days.reduce((sum, row) => sum + row.count, 0), total: days.reduce((sum, row) => sum + row.total, 0) };
}

export async function fetchActivityLogs(user, { start, end, role, page, pageSize }) {
    const { data, error } = await supabase.rpc('read_activity_logs', {
        p_token: user.activity_token, p_start: start.toISOString(), p_end: end.toISOString(),
        p_role: role || null, p_offset: page * pageSize, p_limit: pageSize,
    });
    if (error) throw error;
    return data;
}
