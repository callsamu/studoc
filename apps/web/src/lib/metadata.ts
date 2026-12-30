export interface DocumentMetadata {
  title: string;
  author: string;
  year: string;
  degree: string;
  local: string;
  institution: string;
}

export function createEmptyDocumentMetadata(): DocumentMetadata {
  return {
    title: 'Impactos da Automação na Organização do Trabalho Contemporâneo',
    author: 'Júlia Amaro',
    year: '2025',
    degree: 'Bacharelado em Sociologia',
    local: 'Maceió',
    institution: 'ICHCA-UFAl',
  };
}
