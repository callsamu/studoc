export interface PretextualElementDefinition {
  id: EditablePretextualElementId;
  label: string;
  prompt: string;
  placeholder: string;
  sectionClass: string;
}

export type EditablePretextualElementId =
  | 'dedicatoria'
  | 'agradecimentos'
  | 'epigrafe'
  | 'resumo'
  | 'abstract';

export type PretextualElementsContent = Record<
  EditablePretextualElementId,
  string
>;

export const EDITABLE_PRETEXTUAL_ELEMENTS: readonly PretextualElementDefinition[] =
  [
    {
      id: 'dedicatoria',
      label: 'Dedicatória',
      prompt:
        'Escreva a dedicatória do trabalho. Ela não possui título e costuma ser breve.',
      placeholder:
        'Ex.: À minha família, pelo apoio incondicional em cada etapa deste percurso.',
      sectionClass: 'dedicatoria',
    },
    {
      id: 'agradecimentos',
      label: 'Agradecimentos',
      prompt:
        'Escreva os agradecimentos às pessoas e instituições que contribuíram para a realização do trabalho. O título é gerado automaticamente.',
      placeholder:
        'Ex.: Agradeço à minha família, aos professores e aos colegas pelo apoio durante a graduação.',
      sectionClass: 'agradecimentos',
    },
    {
      id: 'epigrafe',
      label: 'Epígrafe',
      prompt:
        'Escreva a epígrafe do trabalho, incluindo a citação e a indicação de autoria.',
      placeholder:
        'Ex.: “O mundo do futuro será uma luta cada vez mais exigente...” — Norbert Wiener',
      sectionClass: 'epigrafe',
    },
    {
      id: 'resumo',
      label: 'Resumo',
      prompt:
        'Escreva o resumo em português, em um único parágrafo, e inclua as palavras-chave ao final. O título é gerado automaticamente.',
      placeholder: 'Escreva aqui o resumo do trabalho...',
      sectionClass: 'resumo',
    },
    {
      id: 'abstract',
      label: 'Abstract',
      prompt:
        'Escreva o resumo em inglês (abstract), em um único parágrafo, e inclua as palavras-chave ao final. O título é gerado automaticamente.',
      placeholder: 'Write the abstract here...',
      sectionClass: 'abstract',
    },
  ];

/** Pre-textual elements generated from the document content/metadata. */
export const GENERATED_PRETEXTUAL_ELEMENTS = [
  'capa',
  'folha-de-rosto',
  'folha-de-aprovacao',
  'sumario',
] as const;

export function createEmptyPretextualContent(): PretextualElementsContent {
  return {
    dedicatoria: '',
    agradecimentos: '',
    epigrafe: '',
    resumo: '',
    abstract: '',
  };
}
