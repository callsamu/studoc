import { describe, expect, it } from 'vitest';
import {
  buildDocument,
  generatePretextualContents,
} from './document';
import {
  createEmptyPretextualContent,
  type PretextualElementsContent,
} from './pretextual-elements';

function parseFragment(html: string): HTMLElement {
  const container = document.createElement('div');
  container.innerHTML = html;
  return container;
}

function contentWith(
  overrides: Partial<PretextualElementsContent>,
): PretextualElementsContent {
  return { ...createEmptyPretextualContent(), ...overrides };
}

describe('generatePretextualContents', () => {
  it('renders sections in order with their titles and paragraph content', () => {
    const html = generatePretextualContents(
      contentWith({
        dedicatoria: '<p>À minha família.</p>',
        agradecimentos:
          '<p>Agradeço aos professores.</p><p>Aos amigos.</p>',
        epigrafe: '<p>“Citação” — Autor</p>',
        resumo: '<p>Resumo do trabalho.</p>',
        abstract: '<p>Abstract text.</p>',
      }),
    );

    const container = parseFragment(html);
    const sections = Array.from(container.querySelectorAll('section'));

    expect(sections.map((section) => section.className)).toEqual([
      'dedicatoria',
      'agradecimentos',
      'epigrafe',
      'resumo',
      'abstract',
    ]);

    expect(container.querySelector('.dedicatoria h2')).toBeNull();
    expect(container.querySelector('.dedicatoria p')?.textContent).toBe(
      'À minha família.',
    );

    const agradecimentos = container.querySelector('.agradecimentos');
    expect(agradecimentos?.querySelector('h2')?.textContent).toBe(
      'Agradecimentos',
    );
    expect(
      Array.from(agradecimentos?.querySelectorAll('p') ?? []).map(
        (paragraph) => paragraph.textContent,
      ),
    ).toEqual(['Agradeço aos professores.', 'Aos amigos.']);

    expect(container.querySelector('.epigrafe h2')).toBeNull();
    expect(container.querySelector('.epigrafe p')?.textContent).toBe(
      '“Citação” — Autor',
    );

    expect(container.querySelector('.resumo h2')?.textContent).toBe('Resumo');
    expect(container.querySelector('.resumo p')?.textContent).toBe(
      'Resumo do trabalho.',
    );

    expect(container.querySelector('.abstract h2')?.textContent).toBe(
      'Abstract',
    );
    expect(container.querySelector('.abstract p')?.textContent).toBe(
      'Abstract text.',
    );
  });

  it('omits empty elements and wraps plain-text content into paragraphs', () => {
    const html = generatePretextualContents(
      contentWith({
        dedicatoria: 'Texto simples',
        agradecimentos: 'Primeiro parágrafo.\nSegundo parágrafo.',
        resumo: '   ',
      }),
    );

    const container = parseFragment(html);
    const sections = Array.from(container.querySelectorAll('section'));

    expect(sections.map((section) => section.className)).toEqual([
      'dedicatoria',
      'agradecimentos',
    ]);

    expect(
      Array.from(container.querySelectorAll('.dedicatoria p')).map(
        (paragraph) => paragraph.textContent,
      ),
    ).toEqual(['Texto simples']);

    expect(
      Array.from(container.querySelectorAll('.agradecimentos p')).map(
        (paragraph) => paragraph.textContent,
      ),
    ).toEqual(['Primeiro parágrafo.', 'Segundo parágrafo.']);
  });

  it('renders no sections when there is no content', () => {
    const container = parseFragment(
      generatePretextualContents(createEmptyPretextualContent()),
    );

    expect(container.querySelectorAll('section')).toHaveLength(0);
    expect(container.textContent?.trim()).toBe('');
  });
});

describe('buildDocument', () => {
  it('returns the full document with pre-textual sections before the article body', () => {
    const html = buildDocument({
      body: '<h1>Trabalho</h1><p>Corpo do trabalho.</p>',
      pretextual: contentWith({
        dedicatoria: '<p>À minha família.</p>',
        resumo: '<p>Resumo do trabalho.</p>',
      }),
    });

    const container = parseFragment(html);
    const main = container.querySelector('main');

    expect(main).not.toBeNull();
    expect(main?.className).toBe('abnt');
    expect(main?.getAttribute('lang')).toBe('pt-BR');

    const children = Array.from(main?.children ?? []);
    expect(children.map((child) => child.tagName)).toEqual([
      'SECTION',
      'SECTION',
      'ARTICLE',
    ]);
    expect(children.map((child) => child.className)).toEqual([
      'dedicatoria',
      'resumo',
      '',
    ]);

    const article = main?.querySelector('article');
    expect(article?.querySelector('h1')?.textContent).toBe('Trabalho');
    expect(article?.querySelector('p')?.textContent).toBe(
      'Corpo do trabalho.',
    );
    expect(main?.querySelector('.resumo h2')?.textContent).toBe('Resumo');
  });

  it('still renders the article body when no pre-textual content is provided', () => {
    const html = buildDocument({
      body: '<h1>Somente o corpo</h1>',
      pretextual: createEmptyPretextualContent(),
    });

    const container = parseFragment(html);
    const main = container.querySelector('main');

    expect(main?.querySelectorAll('section')).toHaveLength(0);
    expect(main?.querySelector('article h1')?.textContent).toBe(
      'Somente o corpo',
    );
  });
});
