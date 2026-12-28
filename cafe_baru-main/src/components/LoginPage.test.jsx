// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, screen, waitFor, cleanup } from '@testing-library/react';

const { mockAuthenticateUser } = vi.hoisted(() => ({
  mockAuthenticateUser: vi.fn(),
}));

vi.mock('../utils/authStorage', () => ({
  authenticateUser: mockAuthenticateUser,
}));

import LoginPage from './LoginPage';

describe('LoginPage Component - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // TC-08 (Negative): Validasi input kosong
  it('TC-08: menampilkan pesan error saat username dan password kosong', () => {
    const onLogin = vi.fn();
    render(<LoginPage onLogin={onLogin} />);

    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(screen.getByText('Username dan password wajib diisi')).toBeTruthy();
    expect(mockAuthenticateUser).not.toHaveBeenCalled();
    expect(onLogin).not.toHaveBeenCalled();
  });

  // TC-09 (Boundary): Validasi input hanya berisi spasi
  it('TC-09: menolak submit ketika input hanya berisi spasi', () => {
    const onLogin = vi.fn();
    render(<LoginPage onLogin={onLogin} />);

    fireEvent.change(screen.getByPlaceholderText('Masukkan username'), {
      target: { value: '   ' },
    });
    fireEvent.change(screen.getByPlaceholderText('Masukkan password'), {
      target: { value: '   ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(screen.getByText('Username dan password wajib diisi')).toBeTruthy();
    expect(mockAuthenticateUser).not.toHaveBeenCalled();
    expect(onLogin).not.toHaveBeenCalled();
  });

  // TC-10 (Negative): Login gagal dari autentikasi menampilkan pesan error
  it('TC-10: menampilkan pesan error ketika autentikasi gagal', async () => {
    const onLogin = vi.fn();
    mockAuthenticateUser.mockResolvedValueOnce({
      success: false,
      message: 'Username atau password salah',
    });

    render(<LoginPage onLogin={onLogin} />);

    fireEvent.change(screen.getByPlaceholderText('Masukkan username'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText('Masukkan password'), {
      target: { value: 'salah' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByText('Username atau password salah')).toBeTruthy();
    });
    expect(onLogin).not.toHaveBeenCalled();
  });

  // TC-11 (Positive): Login berhasil memanggil callback onLogin
  it('TC-11: memanggil onLogin dengan data user ketika autentikasi berhasil', async () => {
    const onLogin = vi.fn();
    const fakeUser = { id: 'local-admin', username: 'admin', role: 'admin', label: 'Administrator' };
    mockAuthenticateUser.mockResolvedValueOnce({
      success: true,
      user: fakeUser,
    });

    render(<LoginPage onLogin={onLogin} />);

    fireEvent.change(screen.getByPlaceholderText('Masukkan username'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText('Masukkan password'), {
      target: { value: 'admin123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith(fakeUser);
    });
  });

  // TC-12 (Positive): Toggle tampil/sembunyikan password
  it('TC-12: mengubah tipe input password saat tombol lihat password diklik', () => {
    render(<LoginPage onLogin={vi.fn()} />);

    const passwordInput = screen.getByPlaceholderText('Masukkan password');
    expect(passwordInput.type).toBe('password');

    const buttons = screen.getAllByRole('button');
    const toggleBtn = buttons.find((btn) => btn.getAttribute('type') === 'button');
    fireEvent.click(toggleBtn);

    expect(passwordInput.type).toBe('text');
  });
});
