import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('./lib/Previewer', () => ({
  Previewer: class {
    clear() {}
    async render() {
      return 1;
    }
  },
}));

import App from './App';

afterEach(cleanup);

describe('App', () => {
  it('opens the pre-textual elements menu from the header', () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Elementos pré-textuais' }),
    );

    expect(
      screen.getByRole('dialog', { name: 'Elementos pré-textuais' }),
    ).toBeTruthy();
    expect(screen.getAllByRole('tab').map(tab => tab.textContent)).toEqual([
      'Dedicatória',
      'Agradecimentos',
      'Epígrafe',
      'Resumo',
      'Abstract',
    ]);
  });
});
