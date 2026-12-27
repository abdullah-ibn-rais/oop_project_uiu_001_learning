import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { EditorView } from '@codemirror/view';
import { CodeMirrorLabEditor } from './codemirror/CodeMirrorLabEditor';
import {
  resolveEditorLanguage,
  resolveEditorThemeMode,
  type EditorLangId,
  type EditorThemeMode,
} from './codemirror/pythonCompletions';

interface SyncParams {
  stepId: string;
  value: string;
  editorLang?: string;
  fileLabel?: string;
  labMode?: string;
  appTheme?: string;
  onChange: (nextValue: string) => void;
  onRun: () => void;
}

interface BridgeState {
  stepId: string;
  value: string;
  syncRevision: number;
  language: EditorLangId;
  themeMode: EditorThemeMode;
  onChange: (nextValue: string) => void;
  onRun: () => void;
}

const editorRef: React.MutableRefObject<EditorView | null> = {
  current: null,
};

let persistentMountEl: HTMLDivElement | null = null;
let reactRoot: Root | null = null;
let currentState: BridgeState | null = null;
let syncCounter = 0;

function ensureMountNode(): HTMLDivElement {
  if (!persistentMountEl) {
    persistentMountEl = document.createElement('div');
    persistentMountEl.id = 'lab-editor-persistent-mount';
    persistentMountEl.className = 'lab-editor-persistent-mount';
  }
  if (!reactRoot) {
    reactRoot = createRoot(persistentMountEl);
  }
  return persistentMountEl;
}

function renderBridge(): void {
  if (!currentState || !reactRoot) return;
  const s = currentState;
  reactRoot.render(
    <CodeMirrorLabEditor
      stepId={s.stepId}
      value={s.value}
      syncRevision={s.syncRevision}
      language={s.language}
      themeMode={s.themeMode}
      onChange={(nextVal) => {
        if (currentState) {
          currentState = { ...currentState, value: nextVal };
        }
        s.onChange(nextVal);
      }}
      onRun={s.onRun}
      editorRefOut={editorRef}
    />
  );
}

const StudyCodeEditor = {
  sync(hostEl: HTMLElement | null, params: SyncParams) {
    if (!hostEl) return;
    const mountEl = ensureMountNode();
    if (mountEl.parentElement !== hostEl) {
      hostEl.innerHTML = '';
      hostEl.appendChild(mountEl);
    }
    syncCounter += 1;
    currentState = {
      stepId: params.stepId,
      value: params.value,
      syncRevision: syncCounter,
      language: resolveEditorLanguage(params.editorLang, params.fileLabel, params.labMode),
      themeMode: resolveEditorThemeMode(params.appTheme),
      onChange: params.onChange,
      onRun: params.onRun,
    };
    renderBridge();
  },

  setValue(nextValue: string) {
    if (currentState) {
      syncCounter += 1;
      currentState = { ...currentState, value: nextValue, syncRevision: syncCounter };
      renderBridge();
    }
  },

  setTheme(appTheme: string) {
    const nextMode = resolveEditorThemeMode(appTheme);
    if (currentState && currentState.themeMode !== nextMode) {
      currentState = { ...currentState, themeMode: nextMode };
      renderBridge();
    }
  },

  focus() {
    editorRef.current?.focus();
  },

  layout() {
    editorRef.current?.requestMeasure();
  },

  getValue(): string {
    return editorRef.current?.state.doc.toString() ?? currentState?.value ?? '';
  },

  getEditorView(): EditorView | null {
    return editorRef.current;
  },
};

declare global {
  interface Window {
    StudyCodeEditor?: typeof StudyCodeEditor;
    __onStudyCodeEditorReady?: () => void;
  }
}

window.StudyCodeEditor = StudyCodeEditor;
if (typeof window.__onStudyCodeEditorReady === 'function') {
  window.__onStudyCodeEditorReady();
}
