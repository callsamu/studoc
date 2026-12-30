import type { DocumentMetadata } from '@/lib/metadata';
import { cn } from '@/lib/utils';

interface MetadataFieldDefinition {
  id: keyof DocumentMetadata;
  label: string;
  placeholder: string;
  wide: boolean;
}

const METADATA_FIELDS: readonly MetadataFieldDefinition[] = [
  {
    id: 'title',
    label: 'Título do trabalho',
    placeholder: 'Ex.: Aplicações de inteligência artificial na educação',
    wide: true,
  },
  {
    id: 'author',
    label: 'Autor',
    placeholder: 'Nome completo do autor',
    wide: false,
  },
  {
    id: 'year',
    label: 'Ano',
    placeholder: 'Ex.: 2026',
    wide: false,
  },
  {
    id: 'institution',
    label: 'Instituição',
    placeholder: 'Ex.: Universidade Federal de São Paulo',
    wide: true,
  },
  {
    id: 'degree',
    label: 'Grau acadêmico',
    placeholder: 'Ex.: Bacharelado em Ciência da Computação',
    wide: false,
  },
  {
    id: 'local',
    label: 'Local',
    placeholder: 'Ex.: São Paulo — SP',
    wide: false,
  },
];

export interface MetadataFormProps {
  value: DocumentMetadata;
  onChange: (value: DocumentMetadata) => void;
}

export function MetadataForm({ value, onChange }: MetadataFormProps) {
  function handleFieldChange(field: keyof DocumentMetadata, fieldValue: string) {
    onChange({ ...value, [field]: fieldValue });
  }

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(event) => event.preventDefault()}
    >
      {METADATA_FIELDS.map((field) => (
        <div
          key={field.id}
          className={cn(
            'flex flex-col gap-1.5',
            field.wide ? 'sm:col-span-2' : undefined,
          )}
        >
          <label
            htmlFor={`metadata-${field.id}`}
            className="text-sm font-medium"
          >
            {field.label}
          </label>
          <input
            id={`metadata-${field.id}`}
            name={field.id}
            type="text"
            value={value[field.id]}
            placeholder={field.placeholder}
            onChange={(event) =>
              handleFieldChange(field.id, event.target.value)
            }
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
          />
        </div>
      ))}
    </form>
  );
}
