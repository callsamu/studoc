import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { MetadataForm } from '@/components/metadata-form';
import type { DocumentMetadata } from '@/lib/metadata';

export interface MetadataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: DocumentMetadata;
  onChange: (value: DocumentMetadata) => void;
}

export function MetadataDialog({
  open,
  onOpenChange,
  value,
  onChange,
}: MetadataDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] gap-5 overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Metadados do documento</DialogTitle>
          <DialogDescription>
            Informe os dados do trabalho usados na capa e na folha de rosto.
          </DialogDescription>
        </DialogHeader>

        <MetadataForm value={value} onChange={onChange} />

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Concluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
