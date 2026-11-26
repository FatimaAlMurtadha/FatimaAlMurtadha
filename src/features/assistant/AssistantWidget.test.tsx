import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderApp } from "../../test/renderApp";
import type { AssistantResponse } from "./contract";

function jsonResponse(body: AssistantResponse, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function openAssistant() {
  const utils = renderApp();
  await utils.user.click(screen.getByRole("button", { name: "Ask the AI assistant" }));
  const dialog = await screen.findByRole("dialog", { name: "AI assistant" });
  return { ...utils, dialog };
}

function sentBody(callIndex = 0): unknown {
  const init = fetchMock.mock.calls[callIndex]?.[1];
  return JSON.parse(String(init?.body));
}

describe("AI assistant", () => {
  it("opens a chat dialog with the input focused and starter questions", async () => {
    const { dialog } = await openAssistant();

    expect(within(dialog).getByRole("textbox", { name: "Your question" })).toHaveFocus();
    expect(within(dialog).getAllByRole("button", { name: /Fatima/ }).length).toBeGreaterThan(0);
  });

  it("sends the question with the current language and shows the reply", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ status: "ok", reply: "She builds AI systems." }),
    );
    const { user, dialog } = await openAssistant();

    await user.type(within(dialog).getByRole("textbox"), "What does she do?{Enter}");

    expect(await within(dialog).findByText("She builds AI systems.")).toBeInTheDocument();
    expect(within(dialog).getByText("What does she do?")).toBeInTheDocument();
    expect(sentBody()).toEqual({
      language: "en",
      messages: [{ role: "user", content: "What does she do?" }],
    });
  });

  it("keeps Shift+Enter as a new line instead of sending", async () => {
    const { user, dialog } = await openAssistant();
    const input = within(dialog).getByRole("textbox");

    await user.type(input, "Line one{Shift>}{Enter}{/Shift}Line two");

    expect(fetchMock).not.toHaveBeenCalled();
    expect(input).toHaveValue("Line one\nLine two");
  });

  it("sends a starter question when clicked, with the whole conversation next time", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ status: "ok", reply: "Python, C# and React." }))
      .mockResolvedValueOnce(jsonResponse({ status: "ok", reply: "Yes." }));
    const { user, dialog } = await openAssistant();

    await user.click(
      within(dialog).getByRole("button", { name: "What are Fatima's strongest skills?" }),
    );
    await within(dialog).findByText("Python, C# and React.");
    await user.type(within(dialog).getByRole("textbox"), "Testing too?{Enter}");
    await within(dialog).findByText("Yes.");

    expect(sentBody(1)).toEqual({
      language: "en",
      messages: [
        { role: "user", content: "What are Fatima's strongest skills?" },
        { role: "assistant", content: "Python, C# and React." },
        { role: "user", content: "Testing too?" },
      ],
    });
  });

  it("explains errors and lets the visitor retry", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ status: "error", error: "rate_limited" }, 429))
      .mockResolvedValueOnce(jsonResponse({ status: "ok", reply: "Back again." }));
    const { user, dialog } = await openAssistant();

    await user.type(within(dialog).getByRole("textbox"), "Hello?{Enter}");
    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent("Lots of questions right now");

    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await within(dialog).findByText("Back again.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("treats a network failure as a retryable error", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const { user, dialog } = await openAssistant();

    await user.type(within(dialog).getByRole("textbox"), "Hello?{Enter}");

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Couldn't reach the assistant",
    );
  });

  it("previews an email draft and only opens the email app on request", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        status: "ok",
        reply: "Here is a draft.",
        emailDraft: { subject: "Job opportunity", body: "Hi Fatima,\nLet's talk." },
      }),
    );
    const { user, dialog } = await openAssistant();

    await user.type(within(dialog).getByRole("textbox"), "Help me contact her{Enter}");
    const draft = await within(dialog).findByRole("region", { name: "Email draft" });

    expect(within(draft).getByText("Job opportunity")).toBeInTheDocument();
    const link = within(draft).getByRole("link", { name: "Open in my email app" });
    expect(link).toHaveAttribute(
      "href",
      "mailto:sukaina77150@gmail.com?subject=Job%20opportunity&body=Hi%20Fatima%2C%0D%0ALet's%20talk.",
    );
  });

  it("closes with Escape, returns focus to the launcher and keeps the conversation", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ status: "ok", reply: "Remembered." }));
    const { user, dialog } = await openAssistant();
    await user.type(within(dialog).getByRole("textbox"), "Hi{Enter}");
    await within(dialog).findByText("Remembered.");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    const launcher = screen.getByRole("button", { name: "Ask the AI assistant" });
    expect(launcher).toHaveFocus();

    await user.click(launcher);
    expect(await screen.findByText("Remembered.")).toBeInTheDocument();
  });

  it("can expand the chat window and start a new conversation", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ status: "ok", reply: "First answer." }));
    const { user, dialog } = await openAssistant();

    const expand = within(dialog).getByRole("button", { name: "Larger chat window" });
    await user.click(expand);
    expect(expand).toHaveAttribute("aria-pressed", "true");
    expect(dialog).toHaveClass("assistant-panel--expanded");

    await user.type(within(dialog).getByRole("textbox"), "Hi{Enter}");
    await within(dialog).findByText("First answer.");
    await user.click(within(dialog).getByRole("button", { name: "Start a new conversation" }));
    expect(within(dialog).queryByText("First answer.")).not.toBeInTheDocument();
  });

  it("speaks the visitor's language", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ status: "ok", reply: "مرحبًا" }));
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: /^AR/ }));
    await user.click(screen.getByRole("button", { name: "اسأل المساعد الذكي" }));
    const dialog = await screen.findByRole("dialog", { name: "المساعد الذكي" });

    await user.type(within(dialog).getByRole("textbox"), "من هي؟{Enter}");
    await within(dialog).findByText("مرحبًا");

    expect(sentBody()).toMatchObject({ language: "ar" });
  });

  it("is not shown when no assistant backend is configured", () => {
    vi.stubEnv("DEV", false);
    vi.stubEnv("VITE_ASSISTANT_API_URL", "");
    renderApp();

    expect(screen.queryByRole("button", { name: "Ask the AI assistant" })).not.toBeInTheDocument();
  });
});
