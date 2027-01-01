import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const paged = vi.hoisted(() => ({
  rendered: [] as string[],
  releaseFirst: null as (() => void) | null,
}));

vi.mock('pagedjs', () => ({
  Previewer: class {
    async preview(html: string, _styles: unknown, target: HTMLElement) {
      paged.rendered.push(html);

      // Hold the first render open so updates 2 and 3 happen while busy.
      if (paged.rendered.length === 1) {
        await new Promise<void>(resolve => {
          paged.releaseFirst = resolve;
        });
      }

      target.innerHTML = `<div class="pagedjs_pages">${html}</div>`;

      return {
        pages: [],
        total: 1,
        performance: 0,
        rendered: true,
        size: {
          width: { value: 210, unit: 'mm' },
          height: { value: 297, unit: 'mm' },
        },
      };
    }
  },
}));

import { PaginatedPreview } from './paginated-preview';

afterEach(cleanup);

beforeEach(() => {
  paged.rendered.length = 0;
  paged.releaseFirst = null;
});

describe('PaginatedPreview', () => {
  it('renders 3 after 1 is busy while 2 and then 3 arrive', async () => {
    const { rerender, container } = render(
      <PaginatedPreview htmlContent="<p>1</p>" styles={[]} />,
    );

    await waitFor(() => expect(paged.rendered).toHaveLength(1));
    expect(paged.rendered[0]).toBe('<p>1</p>');

    rerender(<PaginatedPreview htmlContent="<p>2</p>" styles={[]} />);
    rerender(<PaginatedPreview htmlContent="<p>3</p>" styles={[]} />);

    await act(async () => {
      paged.releaseFirst?.();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(container.textContent).toBe('3');
    });

    expect(paged.rendered.at(-1)).toBe('<p>3</p>');
  });
});
