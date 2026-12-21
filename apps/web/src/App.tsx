import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Button } from './components/ui/button';
import { Previewer } from 'pagedjs';
import abntCss from './abnt.css?raw';
import content from './example-document.html?raw'
import { useRef } from 'react';

export default function App() {
  const previewContainer = useRef(null);

  const editor = useEditor({
    content: content,
    extensions: [StarterKit],
    editorProps: {
      attributes: {
        class: "tiptap prose dark:prose-invert"
      }
    }
  })

  function onClick() {
    const html = editor.getHTML();
    const article = `<article class="abnt" className="bg-neutral-100">${html}</article>`;
    const pager = new Previewer();
    pager.preview(article, [{'abnt.css': abntCss}], previewContainer.current);
  }

 
  return (
    <div className="mx-5 my-1">
      <Button onClick={onClick}>Preview</Button>
      <div className="flex justify-center m-2">
        <EditorContent editor={editor}>
        </EditorContent>
        <div className="p-4 flex flex-col items-center" ref={previewContainer}></div>
      </div>
    </div>
  )
}
