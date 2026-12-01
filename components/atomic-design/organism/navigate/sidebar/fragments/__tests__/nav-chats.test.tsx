import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NavChats } from "../nav-chats";
import { renderWithProvider } from "../../__mocks__/test-utils";

// Mock reutilizable de getSidebarIcon (función helper en __mocks__/getSidebarIcon.ts)
jest.mock("../../utils", () => ({
  ...jest.requireActual("../../utils"),
  getSidebarIcon: (iconName: string) => {
    const MockIcon = () => <span data-testid={`icon-${iconName}`}>Icon</span>;
    return MockIcon;
  },
}));

const mockChats = [
  {
    id: "chat-1",
    name: "Chat 1",
    url: "#",
    icon: "Frame",
  },
  {
    id: "chat-2",
    name: "Chat 2",
    url: "#",
    icon: "PieChart",
  },
];

describe("NavChats", () => {
  it("should render NavChats with chats", () => {
    renderWithProvider(<NavChats chats={mockChats} />);

    expect(screen.getByText("Chat 1")).toBeInTheDocument();
    expect(screen.getByText("Chat 2")).toBeInTheDocument();
  });

  it("should render chats with icons", () => {
    renderWithProvider(<NavChats chats={mockChats} />);

    expect(screen.getByTestId("icon-Frame")).toBeInTheDocument();
    expect(screen.getByTestId("icon-PieChart")).toBeInTheDocument();
  });

  it("should render group label", () => {
    renderWithProvider(<NavChats chats={mockChats} />);

    expect(screen.getByText("Chats")).toBeInTheDocument();
  });

  it("should not render the group when there are no chats", () => {
    renderWithProvider(<NavChats chats={[]} />);

    expect(screen.queryByText("Chat 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Chats")).not.toBeInTheDocument();
  });

  it("should not render delete actions without onDelete", () => {
    renderWithProvider(<NavChats chats={mockChats} />);

    expect(
      screen.queryByRole("button", { name: "Eliminar chat: Chat 1" })
    ).not.toBeInTheDocument();
  });

  it("should call onDelete with the chat when its delete action is clicked", async () => {
    const user = userEvent.setup();
    const onDelete = jest.fn();
    renderWithProvider(<NavChats chats={mockChats} onDelete={onDelete} />);

    await user.click(
      screen.getByRole("button", { name: "Eliminar chat: Chat 2" })
    );

    expect(onDelete).toHaveBeenCalledWith(mockChats[1]);
  });
});
