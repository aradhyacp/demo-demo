// Shown only when someone @mentions Raison with no actual text.
export function helpMessage(): string {
  return [
    "👋 Hi, I'm **Raison**. I can help you with two things:",
    "• **The Negotiation course** — ask me anything and I'll guide you Socratically.",
    "• **Work-study at Ynov (alternance)** — eligibility, rhythm, salary, finding a company, and more.",
    "",
    "Just type your question in plain language — no commands needed.",
  ].join("\n");
}
