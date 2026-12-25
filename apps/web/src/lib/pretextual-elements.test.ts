import { describe, expect, it } from 'vitest';
import {
  EDITABLE_PRETEXTUAL_ELEMENTS,
  GENERATED_PRETEXTUAL_ELEMENTS,
  createEmptyPretextualContent,
} from './pretextual-elements';

describe('pre-textual elements model', () => {
  it('exposes only the editable pre-textual elements as tabs', () => {
    expect(EDITABLE_PRETEXTUAL_ELEMENTS.map(element => element.id)).toEqual([
      'dedicatoria',
      'agradecimentos',
      'epigrafe',
      'resumo',
      'abstract',
    ]);

    for (const element of EDITABLE_PRETEXTUAL_ELEMENTS) {
      expect(element.label).not.toBe('');
      expect(element.prompt).not.toBe('');
      expect(element.placeholder).not.toBe('');
    }
  });

  it('does not expose generated pre-textual elements as editable', () => {
    const editableIds = new Set<string>(
      EDITABLE_PRETEXTUAL_ELEMENTS.map(element => element.id),
    );

    for (const generatedId of GENERATED_PRETEXTUAL_ELEMENTS) {
      expect(editableIds.has(generatedId)).toBe(false);
    }
  });

  it('starts every editable element empty', () => {
    const content = createEmptyPretextualContent();

    expect(Object.keys(content).sort()).toEqual(
      EDITABLE_PRETEXTUAL_ELEMENTS.map(element => element.id).sort(),
    );
    expect(Object.values(content)).toEqual(
      EDITABLE_PRETEXTUAL_ELEMENTS.map(() => ''),
    );
  });
});
