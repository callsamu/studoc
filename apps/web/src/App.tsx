import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Button } from './components/ui/button';
import { Previewer } from 'pagedjs';
import abntCss from './abnt.css?raw';
import content from './example-document.html?raw'
import { useRef, useState } from 'react';
import { assert, assertDefined } from '@repo/shared/assertion';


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
    <div className="flex items-center mx-5 my-1">
      <Button onClick={onPreview}>Preview</Button>
      <div className="h-screen flex justify-center m-2">
        <article className="h-full overflow-y-scroll">
          <EditorContent editor={editor}>
          </EditorContent>
        </article>
        <aside className="h-full overflow-y-scroll p-4 flex flex-col items-center" ref={previewContainer}></aside>
      </div>
    </div>
  )
}
