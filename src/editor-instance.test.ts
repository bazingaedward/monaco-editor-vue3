import { mount } from '@vue/test-utils';
import { ref } from 'vue';
import { expect, it, vi } from 'vitest';
import CodeEditor from './CodeEditor.vue';
import DiffEditor from './DiffEditor.vue';

const monaco = vi.hoisted(() => ({
  create: vi.fn(),
  createDiffEditor: vi.fn(),
  createModel: vi.fn(),
}));
vi.mock('monaco-editor', () => ({ editor: monaco }));

it('keeps the Monaco receiver when a cursor listener uses an editor stored in ref (#41)', async () => {
  const position = { lineNumber: 1, column: 2 };
  const edit = { range: { startLineNumber: 1, startColumn: 2, endLineNumber: 1, endColumn: 2 }, text: 'a' };
  let moveCursor: () => void = () => { throw new Error('Cursor listener was not registered'); };
  const instance = {
    onDidChangeModelContent: vi.fn(),
    onDidChangeCursorPosition(callback: () => void) { moveCursor = callback; },
    getScrolledVisiblePosition: vi.fn(),
    executeEdits: vi.fn(),
    dispose: vi.fn(),
  };
  monaco.create.mockReturnValue(instance);
  const saved = ref<typeof instance | null>(null);
  const wrapper = mount(CodeEditor, { attrs: {
    onEditorDidMount(editor: typeof instance) {
      saved.value = editor;
      saved.value.onDidChangeCursorPosition(() => {
        saved.value!.getScrolledVisiblePosition(position);
        saved.value!.executeEdits('', [edit]);
      });
    },
  } });
  try {
    await vi.waitFor(() => expect(saved.value).not.toBeNull());
    moveCursor();
    expect(instance.getScrolledVisiblePosition).toHaveBeenCalledWith(position);
    expect(instance.executeEdits).toHaveBeenCalledWith('', [edit]);
    expect(instance.getScrolledVisiblePosition.mock.contexts[0]).toBe(instance);
    expect(instance.executeEdits.mock.contexts[0]).toBe(instance);
  } finally {
    wrapper.unmount();
  }
});

it('preserves the diff editor instance when its mount listener stores it in ref', async () => {
  const instance = {
    setModel: vi.fn(),
    getModifiedEditor: () => ({ onDidChangeModelContent: vi.fn() }),
    dispose: vi.fn(),
  };
  monaco.createDiffEditor.mockReturnValue(instance);
  const saved = ref<typeof instance | null>(null);
  const wrapper = mount(DiffEditor, { attrs: {
    onEditorDidMount(editor: typeof instance) { saved.value = editor; },
  } });
  try {
    await vi.waitFor(() => expect(saved.value).not.toBeNull());
    expect(saved.value).toBe(instance);
  } finally {
    wrapper.unmount();
  }
});
