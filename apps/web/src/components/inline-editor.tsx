import { useEffect, useMemo, useRef } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Document } from '@tiptap/extension-document';
import { Placeholder } from '@tiptap/extensions';
import { cn } from '@/lib/utils';

/**
 * The inline editor is constrained to a single paragraph containing only
 * inline content: text, inline marks (bold, italic and underline) and hard
 * line breaks. Block elements such as headings, lists, quotes and code blocks
 * are not part of the schema.
 */
export function createInlineEditorExtensions(placeholder: string) {
  return [
    StarterKit.configure({
      document: false,
      blockquote: false,
      bulletList: false,
      orderedList: false,
      listItem: false,
      listKeymap: false,
      code: false,
      codeBlock: false,
      heading: false,
      horizontalRule: false,
      link: false,
      strike: false,
      trailingNode: false,
      dropcursor: false,
      gapcursor: false,
    }),
    Document.extend({ content: 'paragraph' }),
    Placeholder.configure({ placeholder }),
  ];
}

export interface InlineEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder: string;
  label: string;
  describedBy?: string;
  className?: string;
}

export function InlineEditor({
  value,
  onChange,
  placeholder,
  label,
  describedBy,
  className,
}: InlineEditorProps) {
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const extensions = useMemo(
    () => createInlineEditorExtensions(placeholder),
    [placeholder],
  );

  const editor = useEditor({
    extensions,
    content: value,
    editorProps: {
      attributes: {
        class:
          'inline-editor min-h-24 max-h-60 overflow-y-auto text-sm leading-relaxed focus:outline-none',
        'aria-label': label,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      },
    },
    onUpdate: ({ editor }) => {
      onChangeRef.current(editor.isEmpty ? '' : editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const currentValue = editor.isEmpty ? '' : editor.getHTML();
    if (currentValue !== value) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div
      className={cn(
        'rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50',
        className,
      )}
    >
      <EditorContent editor={editor} />
    </div>
  );
}
