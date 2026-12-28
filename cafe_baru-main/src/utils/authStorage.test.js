// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockSingle } = vi.hoisted(() => ({
  mockSingle: vi.fn(),
}));

vi.mock('../supabaseClient', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: mockSingle,
          })),
        })),
      })),
    })),
  },
}));

import { getRoleLabel, authenticateUser } from './authStorage';

describe('authStorage - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // TC-02 (Positive): Pemetaan label role yang dikenali
  it('TC-02: mengembalikan label role yang sesuai untuk owner, admin, kasir, dan user', () => {
    expect(getRoleLabel('owner')).toBe('Owner / Pemilik');
    expect(getRoleLabel('admin')).toBe('Administrator');
    expect(getRoleLabel('kasir')).toBe('Kasir');
    expect(getRoleLabel('user')).toBe('Kasir');
  });

  // TC-03 (Boundary): Pemetaan role tidak dikenal mengembalikan nilai aslinya
  it('TC-03: mengembalikan nilai asli ketika role tidak dikenal', () => {
    expect(getRoleLabel('supervisor')).toBe('supervisor');
    expect(getRoleLabel('')).toBe('');
  });

  // TC-04 (Positive): Login berhasil menggunakan akun fallback lokal
  it('TC-04: login berhasil dengan kredensial valid dan menyimpan sesi ke localStorage', async () => {
    mockSingle.mockResolvedValueOnce({ data: null, error: { message: 'Not found' } });

    const result = await authenticateUser('admin', 'admin123');

    expect(result.success).toBe(true);
    expect(result.user.username).toBe('admin');
    expect(result.user.role).toBe('admin');
    expect(JSON.parse(localStorage.getItem('cak_yusop_user')).username).toBe('admin');
  });

  // TC-05 (Boundary): Normalisasi spasi & huruf besar pada username dan password
  it('TC-05: menormalisasi spasi dan huruf kapital saat login', async () => {
    mockSingle.mockResolvedValueOnce({ data: null, error: { message: 'Not found' } });

    const result = await authenticateUser('  Kasir  ', ' kasir123 ');

    expect(result.success).toBe(true);
    expect(result.user.username).toBe('kasir');
    expect(result.user.role).toBe('kasir');
  });

  // TC-06 (Negative): Login ditolak jika password salah
  it('TC-06: menolak login ketika username atau password salah', async () => {
    mockSingle.mockResolvedValueOnce({ data: null, error: { message: 'Not found' } });

    const result = await authenticateUser('admin', 'salah123');

    expect(result.success).toBe(false);
    expect(result.message).toBe('Username atau password salah');
    expect(localStorage.getItem('cak_yusop_user')).toBeNull();
  });

  // TC-07 (Negative): Login ditolak jika akun berstatus nonaktif di database
  it('TC-07: menolak login ketika akun dinonaktifkan', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { id: 'u-1', username: 'budi', role: 'kasir', is_active: false },
      error: null,
    });

    const result = await authenticateUser('budi', 'budi123');

    expect(result.success).toBe(false);
    expect(result.message).toBe('Akun ini telah dinonaktifkan.');
  });
});
