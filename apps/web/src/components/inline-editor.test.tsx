import { act, cleanup, render, screen } from '@testing-library/react';
import { Editor } from '@tiptap/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InlineEditor, createInlineEditorExtensions } from './inline-editor';

afterEach(cleanup);

describe('createInlineEditorExtensions', () => {
  it('only allows inline content inside a single paragraph', () => {
    const editor = new Editor({
      element: document.createElement('div'),
      extensions: createInlineEditorExtensions('Escreva aqui'),
      content: '<p>Texto</p>',
    });

    try {
      expect(editor.schema.topNodeType.spec.content).toBe('paragraph');
      expect(editor.schema.nodes.paragraph.spec.content).toBe('inline*');

      expect(Object.keys(editor.schema.nodes).sort()).toEqual([
        'doc',
        'hardBreak',
        'paragraph',
        'text',
      ]);
      expect(Object.keys(editor.schema.marks).sort()).toEqual([
        'bold',
        'italic',
        'underline',
      ]);
    } finally {
      editor.destroy();
    }
  });

  it('allows inline marks and strips block elements from inserted content', () => {
    const editor = new Editor({
      element: document.createElement('div'),
      extensions: createInlineEditorExtensions('Escreva aqui'),
      content: '<p>Texto inicial</p>',
    });

    try {
      editor.commands.setContent(
        '<p>Texto <strong>forte</strong>, <em>ênfase</em> e <u>sublinhado</u></p>',
      );
      expect(editor.getHTML()).toBe(
        '<p>Texto <strong>forte</strong>, <em>ênfase</em> e <u>sublinhado</u></p>',
      );

      editor.commands.setContent(
        '<h1>Título</h1><ul><li>Item</li></ul><blockquote>Citação</blockquote>',
      );

      const documentNode = editor.getJSON();
      expect(documentNode.content).toHaveLength(1);
      expect(documentNode.content?.[0].type).toBe('paragraph');
    } finally {
      editor.destroy();
    }
  });
});

describe('InlineEditor', () => {
  it('renders a labelled inline editor with a placeholder prompt', () => {
    render(
      <InlineEditor
        label="Resumo"
        placeholder="Escreva aqui o resumo do trabalho..."
        value=""
        onChange={vi.fn()}
      />,
    );

    const editor = screen.getByLabelText('Resumo');
    expect(editor.getAttribute('contenteditable')).toBe('true');
    expect(editor.querySelector('h1, ul, ol, blockquote')).toBeNull();

    const emptyParagraph = editor.querySelector('p.is-editor-empty');
    expect(emptyParagraph?.getAttribute('data-placeholder')).toBe(
      'Escreva aqui o resumo do trabalho...',
    );
  });

  it('renders the supplied inline HTML content', () => {
    render(
      <InlineEditor
        label="Epígrafe"
        placeholder="Escreva a epígrafe"
        value="<p>“Citação” — <em>Autor</em></p>"
        onChange={vi.fn()}
      />,
    );

    const editor = screen.getByLabelText('Epígrafe');
    expect(editor.innerHTML).toBe('<p>“Citação” — <em>Autor</em></p>');
  });

  it('updates when the controlled value changes externally', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <InlineEditor
        label="Resumo"
        placeholder="Escreva o resumo"
        value="<p>Primeira versão</p>"
        onChange={onChange}
      />,
    );

    rerender(
      <InlineEditor
        label="Resumo"
        placeholder="Escreva o resumo"
        value="<p>Versão atualizada</p>"
        onChange={onChange}
      />,
    );

    expect(screen.getByLabelText('Resumo').textContent).toBe(
      'Versão atualizada',
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it('reports edited inline content and keeps a single paragraph', async () => {
    const onChange = vi.fn();
    render(
      <InlineEditor
        label="Resumo"
        placeholder="Escreva o resumo"
        value=""
        onChange={onChange}
      />,
    );

    const editor = screen.getByLabelText('Resumo');
    const paragraph = editor.querySelector('p');
    expect(paragraph).not.toBeNull();

    await act(async () => {
      const textNode = document.createTextNode('Meu resumo');
      paragraph!.replaceChildren(textNode);

      const range = document.createRange();
      range.setStart(textNode, textNode.length);
      range.collapse(true);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);

      await Promise.resolve();
    });

    expect(onChange).toHaveBeenCalledWith('<p>Meu resumo</p>');
    expect(editor.querySelectorAll('p')).toHaveLength(1);
  });
});
