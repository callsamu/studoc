import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';

export default function App() {
  const editor = useEditor({
    content: "<h1>Hello World</h1><p>This is some text</p>",
    extensions: [StarterKit],
    editorProps: {
      attributes: {
        class: "tiptap prose dark:prose-invert"
      }
    }
  })
 
  return (
    <EditorContent editor={editor}>
    </EditorContent>
  )
}
