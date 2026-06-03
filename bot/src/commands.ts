const MARKDOWN_RESPONSE = `# Markdown Test

**Bold**

*Italic*

* Item 1
* Item 2

\`inline code\`

> Block quote`;

export function extractAiQuestion(text: string): string | null | undefined {
  const trimmed = text.trim();

  const bangMatch = trimmed.match(/^!bot\s+question\s+(.+)$/is);
  if (bangMatch) {
    return bangMatch[1].trim();
  }

  const mentionMatch = trimmed.match(/^question\s+(.+)$/is);
  if (mentionMatch) {
    return mentionMatch[1].trim();
  }

  if (/^(!bot\s+)?question$/i.test(trimmed)) {
    return "";
  }

  return null;
}

export function handleCommand(text: string): string | null {
  const normalized = text.trim().toLowerCase();

  switch (normalized) {
    case "hi":
      return "Hello 👋";
    case "hello":
      return "Hi there 👋";
    case "ping":
      return "pong";
    case "markdown":
      return MARKDOWN_RESPONSE;
    default:
      return null;
  }
}

export function aiQuestionUsageMessage(): string {
  return [
    "Ask the negotiation agent a question:",
    "• @bot question <your question>",
    "• !bot question <your question>",
  ].join("\n");
}

export function helpMessage(): string {
  return [
    "Try one of these commands:",
    "• hi",
    "• hello",
    "• ping",
    "• markdown",
    "• @bot question <your question>",
    "• !bot question <your question>",
  ].join("\n");
}
