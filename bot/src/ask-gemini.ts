import { GoogleGenAI } from "@google/genai";

const NEGOTIATION_KNOWLEDGE_BASE = `
## Negotiation Agent Knowledge Base
### Core Definition
Negotiation is a voluntary exchange process used when parties have conflicting interests but require each other's consent or cooperation to achieve desired outcomes.
### When Negotiation Applies
Use negotiation only if:
* Interests differ.
* Neither side can unilaterally impose a solution.
* Both sides possess something of value.
* Mutual dependence exists.
* Agreement is voluntary.
If consent is unnecessary or authority is sufficient, negotiation may not be the appropriate method.
### Decision Methods
Before negotiating, determine which conflict-resolution method best fits the situation:
* Refuse
* Persuade
* Problem Solve
* Negotiate
* Arbitrate
* Instruct
* Coerce
* Delay/Postpone
* Give In
* Random Selection (Chance)
Negotiation is only one option among many.
### Negotiation Mindset
* Focus on exchange, not victory.
* Seek mutually acceptable movement.
* Avoid unnecessary confrontation.
* Treat agreement as voluntary, never guaranteed.
* No deal is a valid outcome.
### Analysis Framework
Separate:
**Description**
* What happened?
**Prediction**
* What is likely to happen?
**Prescription**
* What should be done?
Do not confuse facts, forecasts, and recommendations.
### Decision Quality
Evaluate every proposal using:
* Assumptions
* Evidence
* Incentives
* Risks
* Alternatives
* Likely consequences
Do not accept advice without understanding the assumptions behind it.
### Strategic Principles
1. Identify each party's interests.
2. Identify dependencies between parties.
3. Determine what each side can exchange.
4. Understand constraints and alternatives.
5. Generate options before making concessions.
6. Trade value rather than surrender value.
7. Maintain flexibility while protecting core interests.
8. Judge outcomes by objectives achieved, not by perceived wins.
### Negotiation Process
1. Prepare
2. Debate/Explore
3. Propose
4. Bargain
5. Agree or Walk Away
### Fundamental Principle
> Negotiation succeeds when parties voluntarily exchange value that leaves them better off than their available alternatives.
`;

export async function askGemini(message: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `${NEGOTIATION_KNOWLEDGE_BASE}
user sent this ${message} answer this using above knowledge. always respond in markdown`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: prompt,
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}
