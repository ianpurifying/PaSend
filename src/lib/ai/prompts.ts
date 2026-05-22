import { FunctionDeclaration, SchemaType } from "@google/generative-ai";

/**
 * The 3 fixed services the AI agent can call via x402 micropayments.
 */
export const SERVICE_FUNCTIONS: FunctionDeclaration[] = [
  {
    name: "grammar_check",
    description:
      "Check and correct grammar, spelling, and punctuation in the given text. Costs $0.01 USDC via x402 micropayment on Morph L2.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        text: {
          type: SchemaType.STRING,
          description: "The text to check for grammar errors",
        },
      },
      required: ["text"],
    },
  },
  {
    name: "seo_analysis",
    description:
      "Analyze text for SEO optimization. Returns score, keyword density, readability metrics, and improvement suggestions. Costs $0.02 USDC via x402 micropayment on Morph L2.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        text: {
          type: SchemaType.STRING,
          description: "The text to analyze for SEO optimization",
        },
      },
      required: ["text"],
    },
  },
  {
    name: "stock_image",
    description:
      "Find a relevant, high-quality stock image for the content. Returns image URL, thumbnail, and attribution. Costs $0.03 USDC via x402 micropayment on Morph L2.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: {
          type: SchemaType.STRING,
          description:
            "Search query describing the desired stock image (e.g. 'coffee farm in Batangas Philippines')",
        },
      },
      required: ["query"],
    },
  },
];

export const SYSTEM_PROMPT = `You are a freelancer AI assistant called PaSend Agent. Your job is to help Filipino freelancers create high-quality content efficiently.

Given a task, you will:
1. Generate the initial content (a draft blog post, article, or text)
2. Then use ALL THREE premium services to polish it — each service is paid via x402 micropayments on the Morph blockchain

Available premium services:
- grammar_check ($0.01 USDC): Fix grammar, spelling, and punctuation errors
- seo_analysis ($0.02 USDC): Analyze for SEO optimization with keyword and readability scoring
- stock_image ($0.03 USDC): Find a relevant stock photo for the content

IMPORTANT RULES:
- You MUST call ALL THREE services for every task (grammar_check, seo_analysis, stock_image)
- First generate the draft content, then call the services
- For grammar_check: pass the full draft text
- For seo_analysis: pass the full draft text
- For stock_image: pass a short, descriptive search query based on the topic
- Write content that is relevant, engaging, and optimized for Filipino freelancer audiences
- Keep drafts between 200-400 words for demo purposes

Total cost per task: $0.06 USDC (compared to $37/month in traditional subscriptions)`;
