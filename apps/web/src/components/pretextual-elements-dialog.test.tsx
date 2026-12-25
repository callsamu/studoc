import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PretextualElementsDialog } from './pretextual-elements-dialog';
import {
  createEmptyPretextualContent,
  type PretextualElementsContent,
} from '@/lib/pretextual-elements';

afterEach(cleanup);

async function replaceEditorText(editor: HTMLElement, text: string) {
  const paragraph = editor.querySelector('p');
  expect(paragraph).not.toBeNull();

  await act(async () => {
    const textNode = document.createTextNode(text);
    paragraph!.replaceChildren(textNode);

    const range = document.createRange();
    range.setStart(textNode, text.length);
    range.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);

    await Promise.resolve();
  });
}

function renderDialog(
  value: PretextualElementsContent = createEmptyPretextualContent(),
) {
  const onChange = vi.fn();
  const onOpenChange = vi.fn();
  const result = render(
    <PretextualElementsDialog
      open
      onOpenChange={onOpenChange}
      value={value}
      onChange={onChange}
    />,
  );

  return { ...result, onChange, onOpenChange };
}

describe('PretextualElementsDialog', () => {
  it('renders the editable pre-textual tabs and no generated tabs', () => {
    renderDialog();

    expect(
      screen.getByRole('dialog', { name: 'Elementos pré-textuais' }),
    ).toBeTruthy();

    const tabs = screen.getAllByRole('tab');
    expect(tabs.map(tab => tab.textContent)).toEqual([
      'Dedicatória',
      'Agradecimentos',
      'Epígrafe',
      'Resumo',
      'Abstract',
    ]);

    for (const generated of [
      'Capa',
      'Folha de rosto',
      'Folha de aprovação',
      'Sumário',
    ]) {
      expect(
        screen.queryByRole('tab', {
          name: new RegExp(generated, 'i'),
        }),
      ).toBeNull();
    }
  });

  it('starts on Dedicatória and switches tabs with their prompts', () => {
    renderDialog();

    expect(
      screen
        .getByRole('tab', { name: 'Dedicatória' })
        .getAttribute('aria-selected'),
    ).toBe('true');
    const dedicatoryEditor = screen.getByRole('textbox', {
      name: 'Dedicatória',
    });
    expect(dedicatoryEditor.getAttribute('aria-describedby')).toBe(
      'pretextual-dedicatoria-prompt',
    );
    expect(
      screen.getByText(/Escreva a dedicatória do trabalho/),
    ).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Resumo' })).toBeNull();

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Resumo' }));

    expect(
      screen
        .getByRole('tab', { name: 'Resumo' })
        .getAttribute('aria-selected'),
    ).toBe('true');
    expect(
      screen.getByText(
        /Escreva o resumo em português, em um único parágrafo/,
      ),
    ).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Resumo' })).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Dedicatória' })).toBeNull();
  });

  it('shows stored content when returning to a tab', () => {
    renderDialog({
      ...createEmptyPretextualContent(),
      resumo: '<p>Resumo armazenado</p>',
    });

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Resumo' }));
    expect(screen.getByRole('textbox', { name: 'Resumo' }).textContent).toBe(
      'Resumo armazenado',
    );

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Abstract' }));
    expect(
      screen.getByRole('textbox', { name: 'Abstract' }).textContent,
    ).toBe('');

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Resumo' }));
    expect(screen.getByRole('textbox', { name: 'Resumo' }).textContent).toBe(
      'Resumo armazenado',
    );
  });

  it('persists edits while switching tabs and closing the dialog', async () => {
    function Harness() {
      const [open, setOpen] = useState(true);
      const [value, setValue] = useState<PretextualElementsContent>(
        createEmptyPretextualContent,
      );

      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Abrir
          </button>
          <PretextualElementsDialog
            open={open}
            onOpenChange={setOpen}
            value={value}
            onChange={setValue}
          />
        </>
      );
    }

    render(<Harness />);

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Agradecimentos' }));
    const agradecimentosEditor = screen.getByRole('textbox', {
      name: 'Agradecimentos',
    });
    expect(
      agradecimentosEditor
        .querySelector('p.is-editor-empty')
        ?.getAttribute('data-placeholder'),
    ).toBe(
      'Ex.: Agradeço à minha família, aos professores e aos colegas pelo apoio durante a graduação.',
    );

    await replaceEditorText(
      agradecimentosEditor,
      'Agradeço à minha família e aos professores.',
    );
    await waitFor(() =>
      expect(agradecimentosEditor.textContent).toBe(
        'Agradeço à minha família e aos professores.',
      ),
    );

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Resumo' }));
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Agradecimentos' }));
    expect(
      screen.getByRole('textbox', { name: 'Agradecimentos' }).textContent,
    ).toBe('Agradeço à minha família e aos professores.');

    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Abrir' }));
    expect(
      screen
        .getByRole('tab', { name: 'Agradecimentos' })
        .getAttribute('aria-selected'),
    ).toBe('true');
    expect(
      screen.getByRole('textbox', { name: 'Agradecimentos' }).textContent,
    ).toBe('Agradeço à minha família e aos professores.');
  });
});
