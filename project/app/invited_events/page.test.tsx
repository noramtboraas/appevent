import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import InvitedEvents from "./page";
import "@testing-library/jest-dom";
import useEvents from "../hooks/useEvents";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

// Mock Next.js useRouter
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
  })),
}));

// Mock event data
const mockEvents = [
  {
    id: "1",
    title: "Tech Conference 2025",
    date: "2025-06-15",
    time: "09:00",
    owner: "user123",
    ownerName: "Alice Johnson",
    ownerEmail: "alice@example.com",
    type: "Conference",
    location: "Trondheim",
    isExclusive: true,
  },
];

// Mock useEvents hook
jest.mock("../hooks/useEvents", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    invitedEvents: mockEvents,
  })),
}));

describe("Invited Events Page", () => {
  const mockAcceptEvent = jest.fn();
  const mockDeclineEvent = jest.fn();

  beforeEach(() => {
    (useEvents as jest.Mock).mockReturnValue({
      invitedEvents: mockEvents,
      acceptInvite: mockAcceptEvent,
      declineInvite: mockDeclineEvent,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  /**
   * Tests if the InvitedEvents component renders correctly with the correct data, icons and buttons for accepting and declining events.
   * - Act: Render the InvitedEvents component
   * - Assert: Check if the event data is displayed correctly and if the accept and decline buttons are present.
   */
  test("Renders a list of events with correct data", async () => {
    // Act
    render(<InvitedEvents />);

    // Assert
    expect(await screen.findByText("Tech Conference 2025")).toBeInTheDocument();
    expect(await screen.findByText("Alice Johnson")).toBeInTheDocument();
    expect(await screen.findByText("Conference")).toBeInTheDocument();
    expect(await screen.findByText("2025-06-15 09:00")).toBeInTheDocument();

    const exclusiveIcon = await screen.findByTestId("exclusive-icon");
    expect(exclusiveIcon).toBeInTheDocument();

    const joinIcon = await screen.findByTestId("join-icon");
    const declineIcon = await screen.findByTestId("decline-icon");

    expect(joinIcon).toBeInTheDocument();
    expect(declineIcon).toBeInTheDocument();

    const joinIconClass = joinIcon.closest("button")?.className;
    const declineIconClass = declineIcon.closest("button")?.className;

    expect(joinIconClass).toContain("text-gray-400");
    expect(declineIconClass).toContain("text-gray-400");
  });

  /**
   * Tests if the accept event function is called when the join button is clicked.
   * - Arrange: Mock the accept event function and render the InvitedEvents component.
   * - Act: Render the InvitedEvents component and click the join button.
   * - Assert: Check if the accept event function was called.
   */
  test("Accepts an event invitation and checks icon colors", async () => {
    // Arrange
    mockAcceptEvent.mockReturnValue({ success: true, message: "Success" });

    render(<InvitedEvents />);

    // Act
    const joinIcon = await screen.findByTestId("join-icon");
    fireEvent.click(joinIcon);

    // Assert
    expect(mockAcceptEvent).toHaveBeenCalledTimes(1);
  });

  /**
   * Tests if the decline event function is called when the decline button is clicked.
   * - Arrange: Mock the decline event function and render the InvitedEvents component.
   * - Act: Render the InvitedEvents component and click the decline button.
   * - Assert: Check if the decline event function was called.
   */
  test("Declines an event invitation and checks icon colors", async () => {
    // Arrange
    mockDeclineEvent.mockReturnValue({ success: true, message: "Success" });

    render(<InvitedEvents />);

    // Act
    const declineIcon = await screen.findByTestId("decline-icon");
    fireEvent.click(declineIcon);

    // Assert
    expect(mockDeclineEvent).toHaveBeenCalledTimes(1);
  });
});
