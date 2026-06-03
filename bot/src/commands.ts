// Shown only when someone @mentions Raison with no actual text.
export function helpMessage(): string {
  return [
    "👋 Hi, I'm **Raison**. I can help you with two things:",
    "• **The Negotiation course** — ask me anything and I'll guide you Socratically.",
    "• **Studying abroad / ISCOM mobility** — Erasmus, deadlines, documents, and more.",
    "",
    "Just type your question in plain language — no commands needed.",
  ].join("\n");
}
