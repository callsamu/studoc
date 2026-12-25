import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Flow } from 'pagedjs';

type PreviewRenderer = (
  html: string,
  stylesheets: unknown,
  renderTo: HTMLElement,
) => Promise<Flow>;

const pagedJs = vi.hoisted(() => ({
  preview: null as PreviewRenderer | null,
}));

vi.mock('pagedjs', () => ({
  Previewer: class {
    preview(html: string, stylesheets: unknown, renderTo: HTMLElement) {
      if (!pagedJs.preview) {
        throw new Error('Paged.js preview was not configured for this test');
      }

      return pagedJs.preview(html, stylesheets, renderTo);
    }
  },
}));

import { Previewer } from './Previewer';

function createFlow(overrides: Partial<Flow> = {}): Flow {
  return {
    pages: [],
    total: 2,
    performance: 10,
    size: {
      width: { value: 210, unit: 'mm' },
      height: { value: 297, unit: 'mm' },
    },
    rendered: true,
    ...overrides,
  };
}

describe('Previewer', () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement('aside');
    document.body.appendChild(container);
    pagedJs.preview = null;
  });

  afterEach(() => {
    container.remove();
    document.head.querySelectorAll('style').forEach(style => style.remove());
    document.body.replaceChildren();
  });

  it('renders into the container and resolves with render metrics', async () => {
    const stale = document.createElement('p');
    stale.textContent = 'Stale content';
    container.appendChild(stale);

    const preview = { renderTarget: null as HTMLElement | null };
    pagedJs.preview = async (_html, _styles, target) => {
      preview.renderTarget = target;
      target.innerHTML = `
        <div class="pagedjs_pages">
          <article
            class="abnt"
            data-align-last-split-element="justify"
            data-last-split-element="true"
          >
            <p>Rendered content</p>
            <p>Second paragraph</p>
          </article>
        </div>
      `;
      return createFlow({ total: 4, performance: 25 });
    };

    const previewer = new Previewer(container);

    await expect(
      previewer.render('<article class="abnt"><p>Rendered content</p></article>'),
    ).resolves.toEqual({ success: true, time: 25, pages: 4 });

    expect(container.contains(stale)).toBe(false);
    expect(container.textContent).toContain('Rendered content');

    const pages = container.querySelector('.pagedjs_pages');
    expect(pages).not.toBeNull();
    expect(pages?.hasAttribute('data-preview-ready')).toBe(true);
    expect(container.querySelector('[data-align-last-split-element]')).toBeNull();
    expect(preview.renderTarget).not.toBeNull();
    expect(preview.renderTarget?.isConnected).toBe(false);
  });

  it('removes style nodes from the previous render when rendering again', async () => {
    const existingStyle = document.createElement('style');
    existingStyle.dataset.source = 'existing';
    document.head.appendChild(existingStyle);

    const firstStyle = document.createElement('style');
    firstStyle.dataset.source = 'first-render';
    const secondStyle = document.createElement('style');
    secondStyle.dataset.source = 'second-render';

    let renderCount = 0;
    pagedJs.preview = async (_html, _styles, target) => {
      const style = renderCount++ === 0 ? firstStyle : secondStyle;
      document.head.appendChild(style);
      target.innerHTML = `
        <div class="pagedjs_pages">
          <div class="pagedjs_page">${renderCount}</div>
        </div>
      `;
      return createFlow();
    };

    const previewer = new Previewer(container);

    await previewer.render('<article class="abnt"><p>First</p></article>');
    expect(firstStyle.isConnected).toBe(true);

    await previewer.render('<article class="abnt"><p>Second</p></article>');

    expect(firstStyle.isConnected).toBe(false);
    expect(secondStyle.isConnected).toBe(true);
    expect(existingStyle.isConnected).toBe(true);
  });

  it('rejects, cleans up failed render styles, and restores render state when Paged.js throws', async () => {
    const existingStyle = document.createElement('style');
    existingStyle.dataset.source = 'existing';
    document.head.appendChild(existingStyle);

    const ownedStyle = document.createElement('style');
    ownedStyle.dataset.source = 'owned-render';
    const failedStyle = document.createElement('style');
    failedStyle.dataset.source = 'failed-render';

    const preview = { renderTarget: null as HTMLElement | null };
    let renderCount = 0;

    pagedJs.preview = async (_html, _styles, target) => {
      preview.renderTarget = target;

      if (renderCount++ === 0) {
        document.head.appendChild(ownedStyle);
        target.innerHTML =
          '<div class="pagedjs_pages"><div class="pagedjs_page">Previous</div></div>';
        return createFlow();
      }

      document.head.appendChild(failedStyle);
      target.innerHTML =
        '<div class="pagedjs_pages"><div class="pagedjs_page">Broken</div></div>';
      throw new Error('Paged.js failed');
    };

    const previewer = new Previewer(container);

    await previewer.render('<article class="abnt"><p>Previous</p></article>');

    await expect(
      previewer.render('<article class="abnt"><p>Broken</p></article>'),
    ).rejects.toThrow('Paged.js failed');

    expect(failedStyle.isConnected).toBe(false);
    expect(ownedStyle.isConnected).toBe(true);
    expect(existingStyle.isConnected).toBe(true);
    expect(preview.renderTarget?.isConnected).toBe(false);
    expect(container.textContent).toContain('Previous');
    expect(container.textContent).not.toContain('Broken');

    pagedJs.preview = async (_html, _styles, target) => {
      target.innerHTML =
        '<div class="pagedjs_pages"><div class="pagedjs_page">Recovered</div></div>';
      return createFlow({ total: 1 });
    };

    await expect(
      previewer.render('<article class="abnt"><p>Recovered</p></article>'),
    ).resolves.toEqual({ success: true, time: 10, pages: 1 });

    expect(container.textContent).toContain('Recovered');
    expect(container.querySelector('.pagedjs_pages')?.hasAttribute('data-preview-ready')).toBe(true);
  });
});
