import { assertDefined } from '@repo/shared/assertion';
import type { DocumentMetadata } from './metadata';
import {
  EDITABLE_PRETEXTUAL_ELEMENTS,
  type EditablePretextualElementId,
  type PretextualElementsContent,
} from './pretextual-elements';

export interface BuildDocumentInput {
  body: string;
  metadata?: DocumentMetadata;
  pretextual: Partial<PretextualElementsContent>;
}

const ELEMENTS_WITHOUT_TITLE = new Set<EditablePretextualElementId>([
  'dedicatoria',
  'epigrafe',
]);

const BLOCK_START = /^<(?:p|div|blockquote|ul|ol|h[1-6])(?:\s|>)/i;

function generateCover(meta: DocumentMetadata) {
  assertDefined(meta, "Metadata object should be defined");

  return `
    <section role="cover" class="capa">
      <p class="institution">${meta.institution}</p>
      <p class="author">${meta.author}</p>
      <p class="title">${meta.title}</p>
      <p class="subtitle">subtítulo</p>
      <p class="local">${meta.local}</p>
      <p class="year">${meta.year}</p>
    </section>
  `;
}


function generateFacecover(meta: DocumentMetadata) {
  assertDefined(meta, "Metadata object should be defined");

  return `
    <section role="cover" class="folha-de-rosto">
      <p class="author">${meta.author}</p>
      <p class="title">${meta.title}</p>
      <p class="subtitle">subtítulo</p>
      <p class="degree">
        Trabalho de Conclusão de Curso apresentado...
      </p>
      <p class="local">${meta.local}</p>
      <p class="year">${meta.year}</p>
    </section>
  `;
}

function formatParagraphs(content: string): string {
  const trimmed = content.trim();

  if (trimmed === '') {
    return '';
  }

  if (BLOCK_START.test(trimmed)) {
    return trimmed;
  }

  return trimmed
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => `<p>${line}</p>`)
    .join('\n');
}

function hasRenderableContent(html: string): boolean {
  return (
    html
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .trim().length > 0
  );
}

/**
 * Builds the editable pre-textual sections, in document order, from the
 * content entered in the pre-textual elements dialog. Empty elements are
 * omitted. Generated elements such as covers and the table of contents are
 * intentionally not included here.
 */
export function generatePretextualContents(
  contents: Partial<PretextualElementsContent>,
): string {
  return EDITABLE_PRETEXTUAL_ELEMENTS.map((element) => {
    const paragraphs = formatParagraphs(contents[element.id] ?? '');

    if (!hasRenderableContent(paragraphs)) {
      return '';
    }

    const title = ELEMENTS_WITHOUT_TITLE.has(element.id)
      ? ''
      : `<h2>${element.label}</h2>`;

    return [
      `<section class="${element.sectionClass}">`,
      title,
      paragraphs,
      '</section>',
    ]
      .filter((part) => part !== '')
      .join('\n');
  })
    .filter((section) => section !== '')
    .join('\n');
}

/**
 * Assembles the full renderable document from the article body and the
 * editable pre-textual contents.
 */
export function buildDocument({
  body,
  pretextual,
  metadata
}: BuildDocumentInput): string {
  return [
    '<main class="abnt" lang="pt-BR">',
    metadata && generateCover(metadata),
    metadata && generateFacecover(metadata),
    generatePretextualContents(pretextual),
    '<article>',
    body,
    '</article>',
    '</main>',
  ]
    .filter((part) => part !== '')
    .join('\n');
}
