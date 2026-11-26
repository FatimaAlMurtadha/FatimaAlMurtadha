import type { AssistantProvider, ProviderReply, ProviderRequest } from "./types";

/**
 * Offline stand-in for local UI work and tests (AI_PROVIDER=mock).
 * Costs nothing and needs no key; answers are canned.
 */
export function createMockProvider(): AssistantProvider {
  return {
    name: "mock",
    async reply(request: ProviderRequest): Promise<ProviderReply> {
      const question = request.messages.at(-1)?.content ?? "";
      if (/\b(contact|email|mail|hire|kontakt|mejl)\b|تواصل|راسل/i.test(question)) {
        return {
          text: "(mock) Here is a draft you can review and send from your email app.",
          emailDraft: {
            subject: "Hello from your portfolio",
            body: `Hi Fatima,\n\n${question}\n\nBest regards`,
          },
          truncated: false,
        };
      }
      return {
        text: `(mock) You asked: “${question}”. Connect a real provider by setting AI_PROVIDER=anthropic and ANTHROPIC_API_KEY.`,
        truncated: false,
      };
    },
  };
}
