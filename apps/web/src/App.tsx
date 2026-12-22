import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Button } from './components/ui/button';
import { AppShell } from './components/app-shell';
import { Previewer } from 'pagedjs';
import abntCss from './abnt.css?raw';
import content from './example-document.html?raw'
import { useRef, useState } from 'react';
import { assert, assertDefined } from '@repo/shared/assertion';
import { Eye } from 'lucide-react';


export default function App() {
  const [preview, setPreview] = useState(false);
  const previewContainer = useRef<HTMLElement | null>(null);

  const editor = useEditor({
    content: content,
    extensions: [StarterKit],
    editorProps: {
      attributes: {
        class: "tiptap prose dark:prose-invert"
      }
    }
  })


  async function renderPreview(html: string): Promise<number> {
    const article =
      `<article class="abnt" className="bg-neutral-100">${html}</article>`;

    const pager = new Previewer();
    const result = await pager.preview(
      article, [{'abnt.css': abntCss}],
      previewContainer.current
    );  

    console.info(`Rendered ${result.total} in ${result.performance}ms`);
    assert(result.rendered == true, "should have rendered");

    return result.total;
  }

  async function closePreview() {
    const { current: element } = previewContainer;

    assert(preview == true, "Preview should be true")
    assertDefined(element, "Preview container should be mounted")

    if (element) {
      element.innerHTML = "";
    }
  }

  async function onPreview() {
    if (!preview) {
      const html = editor.getHTML();
      renderPreview(html);
      setPreview(true);
    } else {
      closePreview();
      setPreview(false);
    }
  }

 
  return (
    <AppShell
      header={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onPreview}
          aria-label="Preview"
          title="Preview"
          className="bg-transparent hover:bg-black/10 dark:hover:bg-white/10"
        >
          <Eye />
        </Button>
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
  )
}
