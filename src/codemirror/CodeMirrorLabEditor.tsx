import React, { useEffect, useMemo, useRef } from 'react';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { sql, SQLite } from '@codemirror/lang-sql';
import { html } from '@codemirror/lang-html';
import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  completionStatus,
  deleteBracketPair,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete';
import { defaultKeymap, historyKeymap, indentWithTab } from '@codemirror/commands';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { EditorState, Prec, StateEffect, StateField, type Extension } from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView, keymap, tooltips } from '@codemirror/view';
import {
  buildPythonCompletions,
  computeBackspaceUnindentChars,
  computePythonEnterIndent,
  type EditorLangId,
  type EditorThemeMode,
} from './pythonCompletions';

function pythonCompletionSource(context: CompletionContext): CompletionResult | null {
  const line = context.state.doc.lineAt(context.pos);
  const linePrefix = line.text.slice(0, context.pos - line.from);

  // Trigger explicitly via Ctrl+Space, or while typing identifiers / '@' / '.' member access
  const hasTrigger = /(?:@[A-Za-z0-9_.]*|\b(?:request|app)\.[A-Za-z0-9_.]*|[A-Za-z_][A-Za-z0-9_.]*)$/.test(
    linePrefix
  );
  if (!context.explicit && !hasTrigger) {
    return null;
  }

  const code = context.state.doc.toString();
  const { fromOffset, options } = buildPythonCompletions(code, linePrefix);
  const from = context.pos - fromOffset;

  if (!context.explicit && from === context.pos && !/[@.]$/.test(linePrefix)) {
    return null;
  }

  return {
    from,
    options: options.map((spec) => ({
      label: spec.label,
      apply: spec.apply,
      type: spec.type,
      detail: spec.detail,
      info: spec.info,
      boost: spec.boost,
    })),
    validFor: /^[A-Za-z0-9_@.]*$/,
  };
}

const compactBaseTheme = EditorView.theme({
  '&': {
    fontSize: '13.5px',
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  },
  '.cm-scroller': {
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    fontVariantLigatures: 'none',
    fontFeatureSettings: '"liga" 0, "calt" 0',
    lineHeight: '1.58',
    overflowX: 'hidden',
  },
  '.cm-content': {
    padding: '10px 0',
    fontVariantLigatures: 'none',
    fontFeatureSettings: '"liga" 0, "calt" 0',
  },
  '.cm-line': {
    padding: '0 12px 0 8px',
  },
  '.cm-gutters': {
    minWidth: '34px',
  },
  '.cm-lineNumbers .cm-gutterElement': {
    padding: '0 8px 0 6px',
    minWidth: '28px',
    fontSize: '12px',
  },
  '&.cm-focused': {
    outline: 'none',
  },
});

const catppuccinMochaHighlightStyle = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.modifier, t.operatorKeyword],
    color: '#CBA6F7',
    fontWeight: '600',
  },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName), t.propertyName],
    color: '#89B4FA',
  },
  {
    tag: [t.className, t.typeName],
    color: '#F9E2AF',
  },
  {
    tag: [t.string, t.special(t.string), t.character],
    color: '#A6E3A1',
  },
  {
    tag: [t.number, t.bool, t.null, t.atom],
    color: '#FAB387',
  },
  {
    tag: [t.meta, t.tagName, t.operator, t.attributeName, t.angleBracket],
    color: '#94E2D5',
  },
  {
    tag: [t.comment, t.lineComment, t.blockComment],
    color: '#7F849C',
    fontStyle: 'italic',
  },
  {
    tag: [t.variableName, t.name, t.punctuation, t.bracket, t.paren, t.brace, t.squareBracket],
    color: '#CDD6F4',
  },
]);

const catppuccinLatteHighlightStyle = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.modifier, t.operatorKeyword],
    color: '#8839EF',
    fontWeight: '600',
  },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName), t.propertyName],
    color: '#1E66F5',
  },
  {
    tag: [t.className, t.typeName],
    color: '#DF8E1D',
  },
  {
    tag: [t.string, t.special(t.string), t.character],
    color: '#40A02B',
  },
  {
    tag: [t.number, t.bool, t.null, t.atom],
    color: '#FE640B',
  },
  {
    tag: [t.meta, t.tagName, t.operator, t.attributeName, t.angleBracket],
    color: '#179299',
  },
  {
    tag: [t.comment, t.lineComment, t.blockComment],
    color: '#7C7F93',
    fontStyle: 'italic',
  },
  {
    tag: [t.variableName, t.name, t.punctuation, t.bracket, t.paren, t.brace, t.squareBracket],
    color: '#4C4F69',
  },
]);

const darkSurfaceTheme = EditorView.theme(
  {
    '&, &.cm-editor': {
      backgroundColor: '#11111B',
      color: '#CDD6F4',
    },
    '.cm-scroller': {
      backgroundColor: '#11111B',
    },
    '.cm-content': {
      caretColor: '#F5E0DC',
    },
    '.cm-gutters': {
      backgroundColor: '#181825',
      color: '#6C7086',
      borderRight: '1px solid #313244',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(203, 166, 247, 0.07)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(203, 166, 247, 0.13)',
      color: '#CBA6F7',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#F5E0DC',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'rgba(203, 166, 247, 0.22)',
    },
    '.cm-selectionMatch': {
      backgroundColor: 'rgba(148, 226, 213, 0.20)',
    },
  },
  { dark: true }
);

const lightSurfaceTheme = EditorView.theme(
  {
    '&, &.cm-editor': {
      backgroundColor: '#EFF1F5',
      color: '#4C4F69',
    },
    '.cm-scroller': {
      backgroundColor: '#EFF1F5',
    },
    '.cm-content': {
      caretColor: '#8839EF',
    },
    '.cm-gutters': {
      backgroundColor: '#E6E9EF',
      color: '#8C8FA1',
      borderRight: '1px solid #CCD0DA',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(136, 57, 239, 0.06)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(136, 57, 239, 0.11)',
      color: '#8839EF',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#8839EF',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'rgba(136, 57, 239, 0.17)',
    },
    '.cm-selectionMatch': {
      backgroundColor: 'rgba(23, 146, 153, 0.15)',
    },
  },
  { dark: false }
);

const catppuccinMochaTheme: Extension = [
  darkSurfaceTheme,
  syntaxHighlighting(catppuccinMochaHighlightStyle),
];

const catppuccinLatteTheme: Extension = [
  lightSurfaceTheme,
  syntaxHighlighting(catppuccinLatteHighlightStyle),
];

export interface LineMark {
  line: number;
  kind: 'here' | 'trace' | 'error';
}

const setMark = StateEffect.define<LineMark | null>();

const markField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, tr) {
    let next = marks.map(tr.changes);
    for (const effect of tr.effects) {
      if (!effect.is(setMark)) continue;
      const mark = effect.value;
      if (!mark || mark.line < 1 || mark.line > tr.state.doc.lines) {
        next = Decoration.none;
      } else {
        const from = tr.state.doc.line(mark.line).from;
        next = Decoration.set([Decoration.line({ class: `cm-mark-${mark.kind}` }).range(from)]);
      }
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

export interface CodeMirrorLabEditorProps {
  mark?: LineMark | null;
  label?: string;
  height?: string;
  stepId: string;
  value: string;
  syncRevision: number;
  language: EditorLangId;
  themeMode: EditorThemeMode;
  onChange: (nextValue: string) => void;
  onRun: () => void;
  editorRefOut?: React.MutableRefObject<EditorView | null>;
}

export const CodeMirrorLabEditor: React.FC<CodeMirrorLabEditorProps> = ({
  stepId,
  value,
  syncRevision,
  language,
  themeMode,
  onChange,
  onRun,
  editorRefOut,
  mark = null,
  label,
  height = 'clamp(200px, 28vh, 270px)',
}) => {
  const cmRef = useRef<ReactCodeMirrorRef | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  const languageRef = useRef(language);
  const lastStepIdRef = useRef(stepId);
  const isProgrammaticSyncRef = useRef(false);

  onChangeRef.current = onChange;
  onRunRef.current = onRun;
  languageRef.current = language;

  // Force-sync content cleanly on Reset, Insert Solution, or step switches
  useEffect(() => {
    const view = cmRef.current?.view;
    if (!view) return;

    const currentDoc = view.state.doc.toString();
    const stepChanged = lastStepIdRef.current !== stepId;
    lastStepIdRef.current = stepId;

    if (currentDoc !== value) {
      isProgrammaticSyncRef.current = true;
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
        selection: stepChanged ? { anchor: 0 } : undefined,
        scrollIntoView: stepChanged,
      });
      isProgrammaticSyncRef.current = false;
    }
  }, [stepId, value, syncRevision]);

  // Each file gets its own editor (own undo history). The library must not see later
  // `value` changes: it delays them while typing and would then write back old text.
  const initialValue = useMemo(() => value, [stepId]);

  const markLine = mark?.line ?? 0;
  const markKind = mark?.kind ?? 'here';
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const view = cmRef.current?.view;
      if (!view) return;
      const ok = markLine >= 1 && markLine <= view.state.doc.lines;
      view.dispatch({
        effects: [
          setMark.of(ok ? { line: markLine, kind: markKind } : null),
          ...(ok ? [EditorView.scrollIntoView(view.state.doc.line(markLine).from, { y: 'center' })] : []),
        ],
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [markLine, markKind, stepId, syncRevision, language]);

  const extensions = useMemo<Extension[]>(() => {
    const langExt =
      language === 'sql'
        ? sql({ dialect: SQLite })
        : language === 'html'
          ? html()
          : python();

    const autocompleteExt =
      language === 'python'
        ? autocompletion({
            override: [pythonCompletionSource],
            activateOnTyping: true,
            closeOnBlur: true,
            maxRenderedOptions: 20,
          })
        : autocompletion({
            activateOnTyping: true,
            closeOnBlur: true,
          });

    // Highest priority: Ctrl+Enter / Cmd+Enter triggers Run instead of inserting a newline
    const runShortcutExt = Prec.highest(
      keymap.of([
        {
          key: 'Mod-Enter',
          run: () => {
            onRunRef.current();
            return true;
          },
        },
      ])
    );

    // High-priority IDE ergonomics:
    // - Tab accepts autocomplete when open; otherwise falls through to indentWithTab (4 spaces)
    // - Enter accepts autocomplete when open; in Python preserves indent & adds +4 spaces after ':'
    // - Backspace deletes empty bracket/quote pairs first, then unindents leading 4-space stops
    const smartEditingExt = Prec.high(
      keymap.of([
        {
          key: 'Tab',
          run: (view) => {
            if (completionStatus(view.state) === 'active') {
              return acceptCompletion(view);
            }
            return false;
          },
        },
        {
          key: 'Enter',
          run: (view) => {
            if (completionStatus(view.state) === 'active') {
              return acceptCompletion(view);
            }
            if (languageRef.current !== 'python') {
              return false;
            }
            const { main } = view.state.selection;
            const line = view.state.doc.lineAt(main.from);
            const lineBeforeCursor = line.text.slice(0, main.from - line.from);
            const { indent } = computePythonEnterIndent(lineBeforeCursor, 4);
            const insertText = '\n' + indent;
            view.dispatch({
              changes: { from: main.from, to: main.to, insert: insertText },
              selection: { anchor: main.from + insertText.length },
              scrollIntoView: true,
              userEvent: 'input',
            });
            return true;
          },
        },
        {
          key: 'Backspace',
          run: (view) => {
            // 1. Delete empty bracket/quote pair ((), [], {}, "", '') cleanly
            if (deleteBracketPair(view)) {
              return true;
            }
            // 2. Unindent leading spaces cleanly to previous 4-space tab stop
            const { main } = view.state.selection;
            if (!main.empty) return false;
            const line = view.state.doc.lineAt(main.from);
            const beforeCursor = line.text.slice(0, main.from - line.from);
            const unindentChars = computeBackspaceUnindentChars(beforeCursor, 4);
            if (unindentChars > 0) {
              view.dispatch({
                changes: { from: main.from - unindentChars, to: main.from, insert: '' },
                selection: { anchor: main.from - unindentChars },
                userEvent: 'delete.backward',
              });
              return true;
            }
            return false;
          },
        },
      ])
    );

    return [
      markField,
      ...(label ? [EditorView.contentAttributes.of({ 'aria-label': label })] : []),
      runShortcutExt,
      smartEditingExt,
      EditorView.lineWrapping,
      EditorState.tabSize.of(4),
      indentUnit.of('    '),
      closeBrackets(),
      EditorState.languageData.of(() => [
        { closeBrackets: { brackets: ['(', '[', '{', "'", '"'] } },
      ]),
      tooltips({ position: 'fixed' }),
      langExt,
      autocompleteExt,
      keymap.of([
        ...completionKeymap,
        ...closeBracketsKeymap,
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
      ]),
      compactBaseTheme,
    ];
  }, [language]);

  return (
    <div className="lab-cm-container" data-testid="codemirror-lab-editor">
      <CodeMirror
        key={stepId}
        ref={cmRef}
        value={initialValue}
        height={height}
        theme={themeMode === 'dark' ? catppuccinMochaTheme : catppuccinLatteTheme}
        extensions={extensions}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          dropCursor: true,
          allowMultipleSelections: false,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: false,
          autocompletion: false,
          rectangularSelection: false,
          crosshairCursor: false,
          highlightSelectionMatches: true,
          closeBracketsKeymap: false,
          defaultKeymap: false,
          searchKeymap: false,
          historyKeymap: false,
          foldKeymap: false,
          completionKeymap: false,
          lintKeymap: false,
          tabSize: 4,
        }}
        onCreateEditor={(view) => {
          if (editorRefOut) {
            editorRefOut.current = view;
          }
        }}
        onChange={(nextVal) => {
          if (isProgrammaticSyncRef.current) return;
          onChangeRef.current(nextVal);
        }}
      />
    </div>
  );
};
