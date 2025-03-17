import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { useRouter } from "next/navigation";
import AttendingEvents from "./page";
import "@testing-library/jest-dom";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

// Mocking Next.js useRouter:
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
  })),
}));

// Mock event data (only arranged events to match the component's logic)
const mockArrangedEvents = [
  {
    id: "1",
    title: "Tech Conference 2025",
    date: "2025-06-15",
    time: "09:00",
    owner: "user123",
    ownerName: "Alice Johnson",
    ownerEmail: "alice@example.com",
    type: "Conference",
  },
  {
    id: "2",
    title: "Music Festival",
    date: "2025-08-22",
    time: "14:00",
    owner: "user456",
    ownerName: "Bob Smith",
    ownerEmail: "bob@example.com",
    type: "Festival",
  },
];

// Mock the useEvents hook to return the fake event data
jest.mock("../hooks/useEvents", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    registeredEvents: mockArrangedEvents,
  })),
}));

// Mock the authentication hook to simulate a logged-in user
jest.mock("../hooks/useAuth", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    user: { uid: "user123" },
  })),
}));

describe("Attending events Page", () => {
  const mockPush = jest.fn();

  /**
   * Before each test, we:
   * - Mock the useAuth hook to return the user object
   */
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
  });

  /**
   * Runs after each test:
   * - Clears all mock calls to avoid test contamination.
   * - Cleans up the rendered component.
   */
  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  /**
   * Test: Renders a list of arranged events.
   * - Act: Render the CreatedEvents page.
   * - Assert: Expect both test events to be displayed.
   */
  test("Renders a list of arranged events", async () => {
    // Act
    render(<AttendingEvents />);

    // Assert
    expect(await screen.findByText("Tech Conference 2025")).toBeInTheDocument();
    expect(await screen.findByText("Music Festival")).toBeInTheDocument();
  });

  /**
   * Test: Navigates to event page when an event is clicked.
   * - Act: Render the CreatedEvents page and click on the first event.
   * - Assert: Expect navigation to be triggered with the correct event ID.
   */
  test("Navigates to event page when an event is clicked", () => {
    // Act
    render(<AttendingEvents />);
    const firstEvent = screen.getByText("Tech Conference 2025");
    fireEvent.click(firstEvent);

    // Assert
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith("./event/1");
  });
});
