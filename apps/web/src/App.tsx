import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import exampleDocument from './example-document.html?raw';

export default function App() {
  const editor = useEditor({
    content: exampleDocument,
    extensions: [StarterKit],
    editorProps: {
      attributes: {
        class: "tiptap prose dark:prose-invert px-4 py-3 prose-h1:mb-[0.4em]"
      }
    }
  })

  return (
    <div className="m-8">
      <EditorContent editor={editor}>
      </EditorContent>
    </div>
  )
}
