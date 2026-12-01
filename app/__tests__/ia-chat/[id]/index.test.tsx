import { render, screen, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useSearchParams } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import IaChatIdPage from "../../../[locale]/ia-chat/[id]/page";
import { deleteChatHistory } from "@/components/pages/ia-chat/utils";

jest.mock("next/navigation", () => ({
  useSearchParams: jest.fn(),
}));

const CHAT_ID = "test-chat-id";

type ChatMock = {
  messages: {
    id: string;
    role: "user" | "assistant";
    parts: { type: "text"; text: string }[];
  }[];
  status: "ready" | "submitted" | "streaming" | "error";
  error: Error | undefined;
};

const sendMessage = jest.fn();
const regenerate = jest.fn();

const mockChat = (overrides: Partial<ChatMock> = {}) => {
  (useChat as jest.Mock).mockReturnValue({
    messages: [],
    status: "ready",
    error: undefined,
    sendMessage,
    regenerate,
    ...overrides,
  });
};

const renderPage = async () => {
  const params = Promise.resolve({ id: CHAT_ID });
  await act(async () => {
    render(<IaChatIdPage params={params} />);
  });
};

describe("IaChatIdPage", () => {
  const mockGet = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockGet.mockReturnValue(null);
    (useSearchParams as jest.Mock).mockReturnValue({ get: mockGet });
    mockChat();
  });

  it("should render empty state when no messages", async () => {
    await renderPage();
    expect(screen.getByText("Iniciando conversación...")).toBeInTheDocument();
  });

  it("should send the initial query once", async () => {
    mockGet.mockReturnValue("test question");
    await renderPage();
    await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1));
    expect(sendMessage).toHaveBeenCalledWith({ text: "test question" });
  });

  it("should not resend the initial query when history exists", async () => {
    localStorage.setItem(
      `ia-chat:${CHAT_ID}`,
      JSON.stringify([
        { id: "1", role: "user", parts: [{ type: "text", text: "saved" }] },
      ])
    );
    mockGet.mockReturnValue("test question");
    await renderPage();
    expect(sendMessage).not.toHaveBeenCalled();
    expect(useChat).toHaveBeenCalledWith(
      expect.objectContaining({
        id: CHAT_ID,
        messages: [
          { id: "1", role: "user", parts: [{ type: "text", text: "saved" }] },
        ],
      })
    );
  });

  it("should send a question and clear the input", async () => {
    const user = userEvent.setup();
    await renderPage();

    const input = screen.getByPlaceholderText("Escribe tu pregunta...");
    await user.type(input, "new question");
    await user.keyboard("{Enter}");

    expect(sendMessage).toHaveBeenCalledWith({ text: "new question" });
    expect(input).toHaveValue("");
  });

  it("should not send while a response is in progress", async () => {
    const user = userEvent.setup();
    mockChat({ status: "streaming" });
    await renderPage();

    await user.type(
      screen.getByPlaceholderText("Escribe tu pregunta..."),
      "another"
    );
    await user.keyboard("{Enter}");

    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("should display user and assistant messages", async () => {
    mockChat({
      messages: [
        { id: "1", role: "user", parts: [{ type: "text", text: "question" }] },
        {
          id: "2",
          role: "assistant",
          parts: [{ type: "text", text: "answer" }],
        },
      ],
    });
    await renderPage();

    expect(screen.getByText("question")).toBeInTheDocument();
    expect(screen.getByText("answer")).toBeInTheDocument();
  });

  it("should show the thinking indicator while waiting", async () => {
    mockChat({ status: "submitted" });
    await renderPage();
    expect(screen.getByText("Pensando...")).toBeInTheDocument();
  });

  it("should show the rate limit error and retry", async () => {
    const user = userEvent.setup();
    mockChat({ status: "error", error: new Error("RATE_LIMITED") });
    await renderPage();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Hiciste muchas preguntas seguidas"
    );
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(regenerate).toHaveBeenCalled();
  });

  it("should show a generic error for unknown failures", async () => {
    mockChat({ status: "error", error: new Error("boom") });
    await renderPage();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "No pude responder en este momento"
    );
  });

  it("should save the conversation when a response finishes", async () => {
    const onChange = jest.fn();
    window.addEventListener("ia-chat:change", onChange);
    await renderPage();

    const { onFinish } = (useChat as jest.Mock).mock.calls[0][0];
    const finished = [
      { id: "1", role: "user", parts: [{ type: "text", text: "hola" }] },
      { id: "2", role: "assistant", parts: [{ type: "text", text: "hey" }] },
    ];
    act(() => onFinish({ messages: finished }));

    expect(
      JSON.parse(localStorage.getItem(`ia-chat:${CHAT_ID}`) ?? "")
    ).toEqual(finished);
    expect(JSON.parse(localStorage.getItem("ia-chat:index") ?? "")).toEqual([
      CHAT_ID,
    ]);
    expect(onChange).toHaveBeenCalled();
    window.removeEventListener("ia-chat:change", onChange);
  });

  it("should delete a saved conversation", () => {
    localStorage.setItem(`ia-chat:${CHAT_ID}`, "[]");
    localStorage.setItem("ia-chat:index", JSON.stringify(["other", CHAT_ID]));

    deleteChatHistory(CHAT_ID);

    expect(localStorage.getItem(`ia-chat:${CHAT_ID}`)).toBeNull();
    expect(JSON.parse(localStorage.getItem("ia-chat:index") ?? "")).toEqual([
      "other",
    ]);
  });
});
