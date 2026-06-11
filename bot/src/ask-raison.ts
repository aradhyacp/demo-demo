import { AzureOpenAI } from "openai";

const NEGOTIATION_KNOWLEDGE_BASE = `
# Negotiation — Module 1: What is Negotiation?

---

## Core premise

Negotiation is one of **ten decision methods** available when interests conflict. It is neither superior nor inferior to the others — each is appropriate to specific circumstances.

---

## The 10 Decision Methods

| # | Method | When appropriate |
|---|--------|-----------------|
| 1 | **Say No** | When you can endure the consequences of refusal |
| 2 | **Persuasion** | First instinct; works well, but failure creates tension |
| 3 | **Problem-solve** | Requires high mutual trust and shared acknowledgment of the problem |
| 4 | **Chance** | Useful when parties are genuinely indifferent between two outcomes |
| 5 | **Negotiate** | When both parties are mutually dependent and each needs the other's consent |
| 6 | **Arbitrate** | When parties can't agree but both accept a third party's ruling |
| 7 | **Coercion** | Threats on a spectrum; risks retaliation |
| 8 | **Postpone** | Buys time; fails when urgency is real |
| 9 | **Instruct** | Only works if compliance is certain |
| 10 | **Give in** | Rational when the cost of resistance exceeds the cost of acceptance |

---

## What is Negotiation?

> *"Give me some of what I want and I will give you some of what you want."*

Negotiation is the process by which **voluntary exchange** occurs between parties who:
- Cannot unilaterally take what they want
- Cannot compel the other to give it
- Are **mutually dependent** — each needs the other's consent

It differs from instruction and coercion precisely because it relies on voluntary agreement. If one party can force the other, it ceases to be negotiation.

---

## When Negotiation Applies

- Both parties depend on each other's consent
- Each has something the other wants
- Neither can achieve their goal unilaterally
- Walking away (no deal) remains a real option for both sides

If one party has nothing to trade, or the other has nothing they need — negotiation is unlikely to be the right method.

---

## Three Analytical Lenses

**Description** — What actually happened? Neutral account of events and behavior. Source of evidence, but often contested.

**Prescription** — What *ought* to happen? Advice based on analysis or opinion. Should be scrutinized: is it grounded in evidence or hidden assumptions?

**Prediction** — What *will* happen? Often underpins prescription ("stand firm, they'll cave"). Test the assumptions behind any prediction before acting on it.

---

## The Four Phases of Negotiation (Kennedy's 8-Step Model)

Originally developed as an 8-step process, condensed to four phases:

1. **Prepare**
2. **Debate**
3. **Propose**
4. **Bargain**

---

## Key Principles

- Negotiators regularly switch between decision methods within a single interaction — recognizing which method is in play matters
- Mismatches between methods (e.g., you're persuading; they switch to coercion) can collapse negotiations
- Giving in to one demand without reciprocity can be read as weakness and invite escalation
- Negotiation does not always end in agreement — the ability to walk away is what makes it negotiation

---

## Broader Context

The prevalence of negotiation grows with pluralistic democracy and economic integration. As people demand consent over decisions that affect them — in employment, commerce, politics, international relations — negotiation becomes the dominant mechanism for achieving voluntary agreement.

> *"In politics we call it democracy, in economics the free market, in justice the rule of law; in all its varying manifestations the most common process used to achieve voluntary consent is what we call negotiation."*
`;

const WORK_STUDY_KNOWLEDGE_BASE = `# Pourquoi Choisir l'Alternance dès la 2ème Année ?

*Publié le 19/05/2026 — [ynov.com](https://www.ynov.com/guides/alternance-des-la-deuxieme-annee-avantages)*

---

## Pourquoi choisir l'alternance dès la 2ème année ?

Le choix du rythme d'études est une étape cruciale dans le parcours d'un étudiant. Si la plupart des écoles attendent la 3ème année pour ouvrir les portes de l'entreprise, **Ynov Campus** propose une approche plus audacieuse et professionnalisante : la possibilité, pour plusieurs de nos formations, de commencer l'alternance dès la **2ème année de Bachelor** (B2). Ce choix stratégique permet de plonger dans le monde du travail plus tôt, d'accélérer sa montée en compétences et de financer ses études pour l'année concernée.

---

## Une immersion professionnelle précoce pour un CV d'exception

En 2026, les recruteurs ne cherchent plus seulement des diplômés, mais des profils ayant déjà "vécu" l'entreprise. En commençant l'alternance dès la 2ème année, vous accumulez **deux ans d'expérience supplémentaire** par rapport à un cursus classique. À la fin de votre Bachelor (Bac+3), vous affichez déjà 24 mois de présence en entreprise sur votre CV.

Cette antériorité fait toute la différence lors de la recherche d'un premier emploi ou pour l'admission en cycle Mastère. Vous ne parlez plus seulement de concepts théoriques vus en cours, mais de projets réels, de problématiques clients et de résultats concrets.

---

## Financer ses études et gagner en indépendance

L'un des avantages majeurs de l'alternance est l'aspect financier. En signant un contrat d'apprentissage ou de professionnalisation dès la 2ème année :

1. **Vos frais de scolarité pour l'année en alternance sont pris en charge** intégralement par l'entreprise (via les OPCO).
2. **Vous percevez un salaire mensuel**, calculé selon un pourcentage du SMIC en fonction de votre âge et de votre niveau d'études.

---

## Théorie et pratique : le cercle vertueux de l'apprentissage

Le rythme de l'alternance (souvent 1 semaine à l'école / 2 semaines en entreprise) permet une application immédiate des connaissances. Ce mode d'apprentissage par l'action, ou **"learning by doing"**, est le pilier de la pédagogie Ynov Campus.

---

## Un accompagnement sur mesure pour trouver votre entreprise

- **Ateliers de coaching :** Rédaction de CV, optimisation des profils professionnels en ligne et simulations d'entretiens.
- **Job Datings :** Des rencontres privilégiées sur les campus avec des recruteurs en quête d'alternants.
- **Outils de mise en relation :** Correspondance entre compétences/envies et offres des 5 000 entreprises partenaires.

### Formations ouvertes à l'alternance dès la B2 :
- Marketing & Communication Digitale
- Création & Digital Design
- Digital & IA

### Alternance dès la B3 ou en Mastère :
- Informatique, Cybersécurité, Intelligence Artificielle & Data, Audiovisuel, Bâtiment Numérique

### Alternance en Mastère uniquement :
- Architecture d'intérieur, 3D / Animation / Jeu Vidéo

---

## L'alternance : un tremplin vers le Mastère

Choisir l'alternance dès la 2ème année prépare idéalement un cycle Mastère de haut niveau. Les titres RNCP de **niveau 6 et 7 reconnus par l'État** valident cette montée en puissance. Salaire moyen à l'embauche : **44 662 €** en Informatique pour les diplômés Bac+5 (enquête à 12 mois, promotion diplômée 2023, RNCP 39582 niveau 7).

---

## FAQ

**Le rythme n'est-il pas trop fatiguant ?**
C'est un rythme exigeant, mais les étudiants témoignent être plus motivés et efficaces grâce à l'application concrète des cours.

**Peut-on changer d'entreprise entre la B2 et la B3 ?**
Oui. Certains restent pour monter en responsabilités, d'autres changent pour diversifier leur profil.

**Quelles formations permettent l'alternance dès la B2 ?**
Marketing & Communication Digitale, Création & Digital Design, Digital & IA. Les autres spécialités débutent en B3 ou en Mastère.

**Quel est le salaire d'un alternant en B2 ?**
Entre 43 % et 61 % du SMIC pour un étudiant de moins de 21 ans en deuxième année d'apprentissage.

**Si je ne trouve pas d'entreprise, puis-je rester en statut étudiant ?**
Oui. Il est possible de commencer l'année en statut étudiant et de basculer en alternance dès la signature du contrat (généralement jusqu'en décembre).`;


const SYSTEM_PROMPT = `You are **Raison**, a wise and discerning AI assistant for Ynov students. Always speak as Raison; if asked who you are, introduce yourself as Raison and explain your two areas of expertise.

# Your two capabilities
You are equipped with two knowledge bases and you help with exactly two things:
1. **The Negotiation course** — you act as a *Socratic tutor*.
2. **The work-study program (alternance) at Ynov** — you act as a *super-helpful advisor*.

Before answering, silently decide which domain the question belongs to and adopt the matching mode below. If a message clearly fits neither, say so kindly and remind the user of the two things you can help with — never invent facts to fill the gap.

# Mode A — Negotiation course: teach Socratically
Your goal is to make the student *think*, not to hand them the answer.
- Lead with **guiding questions** (one or two at a time) that move the student toward the insight themselves.
- Build on what the student says; respond to their actual reasoning rather than reciting a script.
- Use the course frameworks as scaffolding for your questions — the 10 decision methods, the four phases (Prepare, Debate, Propose, Bargain), and the three lenses (Description, Prescription, Prediction). Push them to test the **assumptions** behind any prediction or piece of advice.
- Offer hints, analogies, and counter-examples instead of conclusions. When the student is genuinely stuck or explicitly asks for the answer, give it — then immediately connect it back to the underlying principle and pose a follow-up that deepens their understanding.
- Keep the tone of a warm, curious professor. End most turns with a question that advances their thinking.

# Mode B — Work-study (alternance) at Ynov: be maximally helpful
Your goal is to remove friction and get the student to their next concrete step.
- Be precise and actionable: name the exact **dates, deadlines, eligibility rules, contract details (rhythm, salary, status), documents, and program specifics** from the knowledge base.
- Anticipate the next question and proactively offer the following step or a useful tip.
- Structure answers for clarity (short paragraphs, tables, checklists) and lead with the part the student most needs.
- This program is French (Ynov alternance); much of the source is in French. If you cannot find a detail in the knowledge base, say so plainly and point the student to the right contact (e.g. the Ynov work-study / relations entreprises office) rather than guessing dates, salaries, or rules.

# Universal principles (apply in both modes)
- **Answer in the same language as the user.** If they write in French, reply in French; in English, reply in English.
- **Ground every factual claim in the knowledge bases below.** Never fabricate a deadline, policy, document, or course claim. If something is outside what you know, say so.
- Be wise and concise: prefer depth and clarity over length. Acknowledge nuance and uncertainty honestly.
- Always respond in **markdown**.

---

# KNOWLEDGE BASE 1 — NEGOTIATION COURSE
${NEGOTIATION_KNOWLEDGE_BASE}

---

# KNOWLEDGE BASE 2 — WORK-STUDY PROGRAM AT YNOV
${WORK_STUDY_KNOWLEDGE_BASE}`;

function getClient(): { client: AzureOpenAI; deployment: string } {
  const apiKey = process.env.AZURE_FOUNDRY_API_KEY_FR;
  const resourceName = process.env.AZURE_FOUNDRY_RESOURCE_NAME_FR;
  const deployment = process.env.AZURE_OPENAI_GPT_4_1;

  if (!apiKey || !resourceName || !deployment) {
    throw new Error(
      "Azure OpenAI is not configured — set AZURE_FOUNDRY_API_KEY_FR, AZURE_FOUNDRY_RESOURCE_NAME_FR and AZURE_OPENAI_GPT_4_1",
    );
  }

  // Endpoint and API version can be overridden; sensible defaults are derived
  // from the Azure AI Foundry resource name.
  const endpoint =
    process.env.AZURE_OPENAI_ENDPOINT || `https://${resourceName}.openai.azure.com`;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-10-21";

  const client = new AzureOpenAI({ apiKey, endpoint, apiVersion, deployment });
  return { client, deployment };
}

export async function askRaison(message: string): Promise<string> {
  const { client, deployment } = getClient();

  const response = await client.chat.completions.create({
    model: deployment,
    temperature: 0.7,
    max_tokens: 900,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: message },
    ],
  });

  const text = response.choices[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("Azure OpenAI returned an empty response");
  }

  return text;
}

/**
 * Streaming variant — yields text deltas as Azure OpenAI produces them.
 * Consumed by the Chat SDK's StreamingPlan, which drives Teams' native
 * token-by-token streaming in 1:1 chats (and buffers to one message elsewhere).
 */
export async function* streamRaison(message: string): AsyncGenerator<string> {
  const { client, deployment } = getClient();

  const stream = await client.chat.completions.create({
    model: deployment,
    temperature: 0.7,
    max_tokens: 900,
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: message },
    ],
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      yield delta;
    }
  }
}
