import { EditorContent, findParentNode, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { UniqueID } from '@tiptap/extension-unique-id';
import { Button } from './components/ui/button';
import { AppShell } from './components/app-shell';
import { PretextualElementsDialog } from './components/pretextual-elements-dialog';
import {
  createEmptyPretextualContent,
  type PretextualElementsContent,
} from './lib/pretextual-elements';
import initialContent from './example-document.html?raw'
import { useRef, useState } from 'react';
import { debounce } from '@repo/shared/helpers';
import { BookOpenText, Eye, FileText } from 'lucide-react';
import { DocumentPreview } from './components/document-preview';
import { EditorToolbar } from './components/editor-toolbar';
import { MetadataDialog } from './components/metadata-dialog';
import {
  createEmptyDocumentMetadata,
  type DocumentMetadata,
} from './lib/metadata';
import { SYNC_ANCHOR_DATA_ATTR, type PaginatedPreviewHandle } from './components/paginated-preview';
import { assertDefined } from '@repo/shared/assertion';


export default function App() {
  const [previewOpen, setPreviewOpen] = useState(false);

  const [pretextualDialogOpen, setPretextualDialogOpen] = useState(false);
  const [pretextualContent, setPretextualContent] =
    useState<PretextualElementsContent>(createEmptyPretextualContent);


  const [metadataDialogOpen, setMetadataDialogOpen] = useState(false);
  const [metadata, setMetadata] = useState<DocumentMetadata>(
    createEmptyDocumentMetadata,
  );
    
  const [body, setBody] = useState("");

  const previewRef   = useRef<PaginatedPreviewHandle>(null);
  const syncFrameRef = useRef<number>(null);

  const editor = useEditor({
    content: initialContent,
    extensions: [
      StarterKit,
      UniqueID.configure({
        attributeName: SYNC_ANCHOR_DATA_ATTR,
        types: 'all',
      })
    ],
    onMount: ({ editor }) => {
      const html = editor.getHTML();
      setBody(html);      
    },
    onUpdate: debounce(({ editor }) => {
      const html = editor.getHTML();
      setBody(html);
    }),
    onSelectionUpdate: ({ transaction: tr }) => {
      const found = findParentNode(() => true)(tr.selection);
      assertDefined(found, "Every node should always a parent except for doc");

      if (syncFrameRef.current) {
        cancelAnimationFrame(syncFrameRef.current);
      }

      const anchor = found.node.attrs[SYNC_ANCHOR_DATA_ATTR];
      assertDefined(found, "All elements should have ids except doc and text");

      syncFrameRef.current = requestAnimationFrame(() => {
        assertDefined(previewRef.current, "Should be defined when preview is open");
        previewRef.current.scrollToAnchor(anchor); 
      });
    },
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
              onClick={() => setMetadataDialogOpen(true)}
              aria-label="Metadados do documento"
              title="Metadados do documento"
              className="bg-transparent hover:bg-black/10 dark:hover:bg-white/10"
            >
              <BookOpenText />
            </Button>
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
        <div className="flex h-full min-h-0 flex-col gap-1">
          {editor ? <EditorToolbar editor={editor} /> : null}
          <article className="min-h-0 flex-1 overflow-y-scroll">
            <EditorContent editor={editor} spellCheck={false}>
            </EditorContent> :
          </article>
        </div>
        {
          previewOpen &&  
            <DocumentPreview
              body={body}
              ref={previewRef}
              metadata={metadata}
              pretextual={pretextualContent}
            />
        }
      </AppShell>
      <MetadataDialog
        open={metadataDialogOpen}
        onOpenChange={setMetadataDialogOpen}
        value={metadata}
        onChange={setMetadata}
      />
      <PretextualElementsDialog
        open={pretextualDialogOpen}
        onOpenChange={setPretextualDialogOpen}
        value={pretextualContent}
        onChange={setPretextualContent}
      />
    </>
  )
}
