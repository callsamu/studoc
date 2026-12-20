import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';

export default function App() {
  const editor = useEditor({
    content: "<h1>Hello World</h1><p>This is some text</p>",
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
