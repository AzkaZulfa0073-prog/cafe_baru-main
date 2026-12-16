// @vitest-environment jsdom

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import App from './App';

describe('App Component', () => {
  it('berhasil ditampilkan tanpa error', () => {
    const { container } = render(<App />);
    expect(container.firstChild).toBeTruthy();
  });
});
