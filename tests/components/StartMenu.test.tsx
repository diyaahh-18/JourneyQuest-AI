import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StartMenu } from '../../src/components/StartMenu';

vi.mock('../../src/utils/soundEffects', () => ({
  soundEffects: {
    getMuted: () => false,
    toggleMute: () => true,
    playSelect: vi.fn(),
    playCoin: vi.fn(),
    playDialogueBlip: vi.fn(),
    playError: vi.fn(),
    playLevelUp: vi.fn(),
  },
}));

describe('StartMenu', () => {
  it('renders title and primary actions with accessible names', () => {
    render(
      <StartMenu onNewAdventure={vi.fn()} onContinue={vi.fn()} hasSaveState={false} />
    );
    expect(screen.getByRole('heading', { name: /journeyquest/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start a new adventure/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /no saved journey/i })).toBeDisabled();
  });

  it('starts a new adventure when clicked', async () => {
    const user = userEvent.setup();
    const onNew = vi.fn();
    render(
      <StartMenu onNewAdventure={onNew} onContinue={vi.fn()} hasSaveState={false} />
    );
    await user.click(screen.getByRole('button', { name: /start a new adventure/i }));
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it('continues when save exists', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    render(
      <StartMenu onNewAdventure={vi.fn()} onContinue={onContinue} hasSaveState />
    );
    const btn = screen.getByRole('button', { name: /continue saved journey/i });
    expect(btn).not.toBeDisabled();
    await user.click(btn);
    expect(onContinue).toHaveBeenCalled();
  });

  it('exposes mute control with aria-label', () => {
    render(
      <StartMenu onNewAdventure={vi.fn()} onContinue={vi.fn()} hasSaveState={false} />
    );
    expect(screen.getByRole('button', { name: /mute sound effects/i })).toBeInTheDocument();
  });
});
