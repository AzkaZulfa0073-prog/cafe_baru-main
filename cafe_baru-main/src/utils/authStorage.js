import { supabase } from '../supabaseClient';
import { logActivity } from './activityLogs';

const USER_SESSION_KEY = 'cak_yusop_user';

// Fallback lokal jika offline / sebelum Supabase sync
const DEFAULT_LOCAL_USERS = {
    owner: { password: 'owner123', role: 'owner', label: 'Owner / Pemilik', full_name: 'Pemilik Toko', is_active: true },
    admin: { password: 'admin123', role: 'admin', label: 'Administrator', full_name: 'Admin Utama', is_active: true },
    kasir: { password: 'kasir123', role: 'kasir', label: 'Kasir', full_name: 'Kasir 1', is_active: true },
};

/**
 * Get role display label
 */
export function getRoleLabel(role) {
    switch (role) {
        case 'owner':
            return 'Owner / Pemilik';
        case 'admin':
            return 'Administrator';
        case 'kasir':
        case 'user':
            return 'Kasir';
        default:
            return role;
    }
}

/**
 * Autentikasi user via Supabase users table (dengan fallback localStorage)
 */
export async function authenticateUser(username, password) {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    try {
        // 1. Cek langsung ke tabel 'users' di Supabase
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('username', cleanUser)
            .eq('password', cleanPass)
            .single();

        if (!error && data) {
            if (data.is_active === false) {
                return { success: false, message: 'Akun ini telah dinonaktifkan.' };
            }
            const sessionUser = { ...data, label: getRoleLabel(data.role) };
            localStorage.setItem(USER_SESSION_KEY, JSON.stringify(sessionUser));
            return { success: true, user: sessionUser };
        }

        // 2. Fallback ke akun bawaan (owner123, admin123, kasir123) jika belum ada di Supabase
        const localUser = DEFAULT_LOCAL_USERS[cleanUser];
        if (localUser && localUser.password === cleanPass) {
            const sessionUser = {
                id: 'local-' + cleanUser,
                username: cleanUser,
                role: localUser.role,
                label: localUser.label,
                full_name: localUser.full_name,
            };
            localStorage.setItem(USER_SESSION_KEY, JSON.stringify(sessionUser));
            return { success: true, user: sessionUser };
        }

        return { success: false, message: 'Username atau password salah' };
    } catch (err) {
        return { success: false, message: 'Gagal login: ' + err.message };
    }
}
/**
 * Fetch semua user dari Supabase
 */
export async function fetchUsersFromSupabase() {
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn('Fetch users fallback:', err.message);
        // Fallback dummy
        return Object.entries(DEFAULT_LOCAL_USERS).map(([username, u], idx) => ({
            id: 'mock-' + idx,
            username,
            full_name: u.full_name,
            role: u.role,
            is_active: u.is_active,
            created_at: new Date().toISOString(),
        }));
    }
}

/**
 * Buat user baru di Supabase (oleh Owner atau Admin)
 */
export async function createUserInSupabase({ username, password, role, full_name }, actor) {
    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanRole = role === 'admin' ? 'admin' : (role === 'owner' ? 'owner' : 'kasir');

    try {
        const { data, error } = await supabase
            .from('users')
            .insert([{
                username: cleanUsername,
                password: cleanPassword,
                role: cleanRole,
                full_name: full_name?.trim() || cleanUsername,
                is_active: true
            }])
            .select();

        if (error) throw error;
        return { success: true, user: data[0] };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Reset password user (oleh Owner atau Admin)
 */
export async function resetPasswordInSupabase(userId, newPassword) {
    try {
        const { error } = await supabase
            .from('users')
            .update({ password: newPassword.trim() })
            .eq('id', userId);

        if (error) throw error;
        return { success: true };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Aktifkan / Nonaktifkan user
 */
export async function toggleUserStatusInSupabase(userId, newStatus) {
    try {
        const { error } = await supabase
            .from('users')
            .update({ is_active: newStatus })
            .eq('id', userId);

        if (error) throw error;
        return { success: true };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Hapus user (opsional)
 */
export async function deleteUserInSupabase(userId) {
    try {
        const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', userId);

        if (error) throw error;
        return { success: true };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Update profil akun sendiri (ubah username / password sendiri)
 */
export async function updateUserAccount(currentUsername, { newUsername, currentPassword, newPassword }) {
    const cleanCurrent = currentUsername.trim().toLowerCase();
    const cleanNew = newUsername ? newUsername.trim().toLowerCase() : cleanCurrent;
    const cleanCurrentPass = currentPassword ? currentPassword.trim() : '';
    const cleanNewPass = newPassword ? newPassword.trim() : null;

    try {
        // Ambil user dari Supabase
        const { data: user, error: fetchErr } = await supabase
            .from('users')
            .select('*')
            .eq('username', cleanCurrent)
            .single();

        if (fetchErr || !user) {
            return { success: false, message: 'Akun tidak ditemukan' };
        }

        if (user.password !== cleanCurrentPass) {
            return { success: false, message: 'Password saat ini salah' };
        }

        const updates = {};
        if (cleanNew !== cleanCurrent) updates.username = cleanNew;
        if (cleanNewPass) updates.password = cleanNewPass;

        if (Object.keys(updates).length > 0) {
            const { error: updateErr } = await supabase
                .from('users')
                .update(updates)
                .eq('id', user.id);

            if (updateErr) throw updateErr;
        }

        const updatedSession = {
            id: user.id,
            username: cleanNew,
            role: user.role,
            label: getRoleLabel(user.role),
            full_name: user.full_name,
        };
        localStorage.setItem(USER_SESSION_KEY, JSON.stringify(updatedSession));

        return { success: true, user: updatedSession };
    } catch (err) {
        return { success: false, message: err.message };
    }
}
