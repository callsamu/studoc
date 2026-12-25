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
import content from './example-document.html?raw'
import { useEffect, useRef, useState } from 'react';
import { assertDefined } from '@repo/shared/assertion';
import { debounce } from '@repo/shared/helpers';
import { Eye, FileText } from 'lucide-react';


type PreviewState = 'closed' | 'open' | 'loading';


export default function App() {
  const [previewState, setPreviewState] = useState<PreviewState>('closed');
  const [pretextualDialogOpen, setPretextualDialogOpen] = useState(false);
  const [pretextualContent, setPretextualContent] =
    useState<PretextualElementsContent>(createEmptyPretextualContent);

  const previewContainer = useRef<HTMLElement | null>(null);
  const previewer        = useRef<Previewer | null>(null);
  const busy             = useRef(false);

  const editor = useEditor({
    content: content,
    extensions: [StarterKit],
    onUpdate: debounce(async ({ editor }: EditorEvents['update']) => {
      const html = editor.getHTML();
      if (previewState === 'open') await renderPreview(html);
    }),
    editorProps: {
      attributes: {
        class: "tiptap prose dark:prose-invert"
      }
    }
  });

  useEffect(() => {
    return () => {
      previewer.current?.clear();
      previewer.current = null;
    };
  }, []);

  async function renderPreview(htmlContent: string) {
    if (busy.current || previewState === 'loading') return;

    busy.current = true;
    setPreviewState('loading');

    try {
      const container = previewContainer.current;
      assertDefined(container, "Preview container should be mounted")
      const instance = previewer.current ?? new Previewer(container);
      previewer.current = instance;
      const html = `<article class="abnt">${htmlContent}</article>`;
      await instance.render(html, [{ 'abnt.css': abntCss }]);
      setPreviewState('open');
    } catch (error) {
      console.error('Failed to render preview', error);
      previewer.current?.clear();
      setPreviewState('closed');
    } finally {
      busy.current = false;
    }    
  }

  function closePreview() {
    previewer.current?.clear();
    setPreviewState('closed');
  }

  async function togglePreview() {
    if (previewState === 'open') {
      closePreview();
    } else {
      const html = editor.getHTML();
      renderPreview(html);
    }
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
              disabled={previewState === 'loading'}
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
        <aside
          className="h-full min-h-0 overflow-y-scroll p-4 flex flex-col items-center"
          ref={previewContainer}
        ></aside>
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
