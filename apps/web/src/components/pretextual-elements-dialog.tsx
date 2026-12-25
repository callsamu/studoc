import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { InlineEditor } from '@/components/inline-editor';
import {
  EDITABLE_PRETEXTUAL_ELEMENTS,
  type EditablePretextualElementId,
  type PretextualElementsContent,
} from '@/lib/pretextual-elements';

export interface PretextualElementsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: PretextualElementsContent;
  onChange: (value: PretextualElementsContent) => void;
}

export function PretextualElementsDialog({
  open,
  onOpenChange,
  value,
  onChange,
}: PretextualElementsDialogProps) {
  const [activeTab, setActiveTab] = useState<EditablePretextualElementId>(
    EDITABLE_PRETEXTUAL_ELEMENTS[0].id,
  );

  function handleElementChange(id: EditablePretextualElementId, html: string) {
    onChange({ ...value, [id]: html });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] gap-5 overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Elementos pré-textuais</DialogTitle>
          <DialogDescription>
            Preencha os elementos pré-textuais editáveis do trabalho. Capa,
            folha de rosto, folha de aprovação e sumário são gerados
            automaticamente pelo editor.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(nextTab) =>
            setActiveTab(nextTab as EditablePretextualElementId)
          }
          className="gap-4"
        >
          <TabsList className="h-auto w-full justify-start overflow-x-auto p-1">
            {EDITABLE_PRETEXTUAL_ELEMENTS.map((element) => (
              <TabsTrigger
                key={element.id}
                value={element.id}
                className="flex-none px-3"
              >
                {element.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {EDITABLE_PRETEXTUAL_ELEMENTS.map((element) => {
            const promptId = `pretextual-${element.id}-prompt`;

            return (
              <TabsContent
                key={element.id}
                value={element.id}
                className="flex flex-col gap-3"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-medium">{element.label}</h3>
                  <p
                    id={promptId}
                    className="text-sm text-muted-foreground"
                  >
                    {element.prompt}
                  </p>
                </div>
                <InlineEditor
                  label={element.label}
                  describedBy={promptId}
                  placeholder={element.placeholder}
                  value={value[element.id]}
                  onChange={(html) => handleElementChange(element.id, html)}
                />
              </TabsContent>
            );
          })}
        </Tabs>

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Concluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
