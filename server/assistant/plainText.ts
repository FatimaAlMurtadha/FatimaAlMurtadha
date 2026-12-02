/**
 * Turns common Markdown into plain text. The chat shows replies as plain text
 * (no HTML rendering, so nothing can be injected), and models sometimes use
 * Markdown despite being asked not to — visitors would otherwise see raw
 * "####" and "**". Applied to every provider's output.
 */
export function toPlainText(text: string): string {
  return (
    text
      // Headings: "### Title" → "Title"
      .replace(/^[ \t]*#{1,6}[ \t]+/gm, "")
      // Horizontal rules
      .replace(/^[ \t]*([-*_])([ \t]*\1){2,}[ \t]*$/gm, "")
      // Bullets "* item" / "+ item" → "- item"
      .replace(/^([ \t]*)[*+][ \t]+/gm, "$1- ")
      // Bold / italic markers around text
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      .replace(/(^|[\s(])\*(?!\s)([^*\n]+?)\*(?=[\s).,;:!?]|$)/gm, "$1$2")
      // Inline code
      .replace(/`([^`\n]+)`/g, "$1")
      // Links: [text](url) → text (url)
      .replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1 ($2)")
      // At most one blank line in a row
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}
