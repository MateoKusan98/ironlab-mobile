import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { QuickRpeChips } from '../QuickRpeChips';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string; rpe?: string }) => (o?.defaultValue ?? _k).replace('{{rpe}}', o?.rpe ?? '') }),
}));

describe('QuickRpeChips on a light set (2026-12-22)', () => {
  it('asks easy / as planned / hard instead of 4.5-vs-5 on the 165 × 3 back-down', async () => {
    const onLog = jest.fn();
    await render(<QuickRpeChips targetRpe={4.5} onLog={onLog} />);
    expect(screen.queryByText('5')).toBeNull();
    await fireEvent.press(screen.getByText('As planned'));
    expect(onLog).toHaveBeenCalledWith({ rpe: '4.5', effortFeel: 'planned' });
  });

  it('"Hard" opens the numbers, and a number is logged as a precise rating', async () => {
    const onLog = jest.fn();
    await render(<QuickRpeChips targetRpe={4.5} onLog={onLog} />);
    await fireEvent.press(screen.getByText('Hard…'));
    expect(onLog).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('8'));
    expect(onLog).toHaveBeenCalledWith({ rpe: '8' });
  });

  it('keeps the half-point chips on heavy work (185 × 2 @ 7.5)', async () => {
    await render(<QuickRpeChips targetRpe={7.5} onLog={jest.fn()} />);
    expect(screen.getByText('7.5')).toBeTruthy();
    expect(screen.queryByText('As planned')).toBeNull();
  });
});
