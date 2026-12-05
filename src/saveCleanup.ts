import type * as monaco from "monaco-editor";

export type CleanupOptions = { trimTrailingWhitespace: boolean; insertFinalNewline: boolean };

/** Markdown uses two trailing spaces as a line break, so trailing whitespace is kept there. */
export const keepsTrailingWhitespace = (path: string) => /\.(md|markdown|mdx)$/i.test(path);

/** The clean-up Veyra applies on save, as plain text: used for files that aren't in the editor. Keeps CRLF or LF. */
export function cleanupText(text: string, path: string, options: CleanupOptions): string {
  let out = text;
  if (options.trimTrailingWhitespace && !keepsTrailingWhitespace(path)) out = out.replace(/[ \t]+(?=\r?\n|$)/g, "");
  if (options.insertFinalNewline && out.length > 0 && !out.endsWith("\n")) out += out.includes("\r\n") ? "\r\n" : "\n";
  return out;
}

/** The same clean-up as editor edits, so the cursor stays put and one Undo reverts it. */
export function cleanupModel(model: monaco.editor.ITextModel, path: string, options: CleanupOptions): monaco.editor.IIdentifiedSingleEditOperation[] {
  const edits: monaco.editor.IIdentifiedSingleEditOperation[] = [];
  const lines = model.getLineCount();
  if (options.trimTrailingWhitespace && !keepsTrailingWhitespace(path)) {
    for (let line = 1; line <= lines; line++) {
      const content = model.getLineContent(line);
      const trailing = content.length - content.replace(/[ \t]+$/, "").length;
      if (trailing) edits.push({ range: { startLineNumber: line, startColumn: content.length - trailing + 1, endLineNumber: line, endColumn: content.length + 1 }, text: "" });
    }
  }
  if (options.insertFinalNewline && model.getValueLength() > 0) {
    const last = model.getLineContent(lines);
    // The last line is empty when the file already ends with a newline (or will, once its trailing spaces are trimmed away).
    if (last.length > 0 && !(options.trimTrailingWhitespace && !keepsTrailingWhitespace(path) && /^[ \t]+$/.test(last))) {
      // If the last line's trailing spaces are being trimmed, replace them with the newline: two edits at one spot would clash.
      const trim = edits.find(edit => edit.range.startLineNumber === lines);
      if (trim) trim.text = model.getEOL();
      else edits.push({ range: { startLineNumber: lines, startColumn: last.length + 1, endLineNumber: lines, endColumn: last.length + 1 }, text: model.getEOL() });
    }
  }
  return edits;
}
