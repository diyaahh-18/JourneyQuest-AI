import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../../src/App';

vi.mock('../../src/utils/soundEffects', () => ({
  soundEffects: {
    getMuted: () => false,
    toggleMute: () => false,
    playSelect: vi.fn(),
    playCoin: vi.fn(),
    playDialogueBlip: vi.fn(),
    playError: vi.fn(),
    playLevelUp: vi.fn(),
  },
}));

describe('App accessibility shell', () => {
  it('provides skip link and main landmark', () => {
    render(<App />);
    const skip = screen.getByRole('link', { name: /skip to main content/i });
    expect(skip).toHaveAttribute('href', '#main-content');
    expect(document.getElementById('main-content')).toBeTruthy();
  });

  it('shows start menu region on load', () => {
    render(<App />);
    expect(screen.getByRole('region', { name: /start menu/i })).toBeInTheDocument();
  });
});
