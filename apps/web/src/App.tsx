import { Editor, EditorContent, useEditor, type EditorEvents } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Button } from './components/ui/button';
import { AppShell } from './components/app-shell';
import { PretextualElementsDialog } from './components/pretextual-elements-dialog';
import { Previewer } from './lib/Previewer';
import {
  createEmptyPretextualContent,
  type PretextualElementsContent,
} from './lib/pretextual-elements';
import abntCss from './abnt.css?raw';
import initialContent from './example-document.html?raw'
import { useEffect, useRef, useState } from 'react';
import { assertDefined } from '@repo/shared/assertion';
import { debounce } from '@repo/shared/helpers';
import { Eye, FileText } from 'lucide-react';
import { PaginatedPreview } from './components/paginated-preview';


export default function App() {
  const [previewOpen, setPreviewOpen] = useState(false);

  const [pretextualDialogOpen, setPretextualDialogOpen] = useState(false);
  const [pretextualContent, setPretextualContent] =
    useState<PretextualElementsContent>(createEmptyPretextualContent);
    
  const [content, setContent] = useState("");

  const editor = useEditor({
    content: initialContent,
    extensions: [StarterKit],
    onMount: ({ editor }) => {
      const html = editor.getHTML();
      setContent(`<article class="abnt" lang="pt-BR">${html}</article>`);      
    },
    onUpdate: debounce(({ editor }) => {
      const html = editor.getHTML();
      setContent(`<article class="abnt" lang="pt-BR">${html}</article>`);
    }),
    editorProps: {
      attributes: {
        class: "tiptap prose dark:prose-invert"
      }
    }
  });


  async function togglePreview() {
    setPreviewOpen(!previewOpen);
  }

 
  return (
    <>
      <AppShell
        header={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setPretextualDialogOpen(true)}
              aria-label="Elementos pré-textuais"
              title="Elementos pré-textuais"
              className="bg-transparent hover:bg-black/10 dark:hover:bg-white/10"
            >
              <FileText />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={togglePreview}
              aria-label="Preview"
              title="Preview"
              className="bg-transparent hover:bg-black/10 dark:hover:bg-white/10"
            >
              <Eye />
            </Button>
          </>
        }
        contentClassName="flex justify-center gap-2 p-2"
      >
        <article className="h-full min-h-0 overflow-y-scroll">
          <EditorContent editor={editor} spellCheck={false}>
          </EditorContent>
        </article>
        {
          previewOpen &&  
            <PaginatedPreview
              htmlContent={content}
              styles={[{'abnt.css': abntCss}]}
              onRenderRequest={() => {}}
              onRenderFinished={() => {}}
            />
        }
      </AppShell>
      <PretextualElementsDialog
        open={pretextualDialogOpen}
        onOpenChange={setPretextualDialogOpen}
        value={pretextualContent}
        onChange={setPretextualContent}
      />
    </>
  )
}
