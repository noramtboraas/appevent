import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { useRouter } from "next/navigation";
import Events from "./page";
import "@testing-library/jest-dom";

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

// Mock useEvents hook
jest.mock("../hooks/useEvents", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    allEvents: mockEvents,
  })),
}));

describe("Events Page", () => {
  const mockPush = jest.fn();

  /**
   * Runs before each test:
   * - Mocks the Next.js useRouter hook.
   * - Ensures that every test starts with a fresh mock implementation.
   */
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
  });

  /**
   * Runs after each test:
   * - Clears all mock calls to avoid test contamination.
   * - Ensures that each test runs independently without leftovers from previous tests.
   */
  afterEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Tests if the events page renders correctly.
   * Arrange: Renders the events page.
   * Assert: Ensures that the events are rendered with the correct data.
   */
  test("Renders a list of events with correct data", async () => {
    // Arrange
    render(<Events />);

    // Assert
    expect(await screen.findByText("Tech Conference 2025")).toBeInTheDocument();
    expect(await screen.findByText("Alice Johnson")).toBeInTheDocument();
    expect(await screen.findByText("Conference")).toBeInTheDocument();
    expect(await screen.findByText("2025-06-15 09:00")).toBeInTheDocument();

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();
    expect(await screen.findByText("Bob Smith")).toBeInTheDocument();
    expect(await screen.findByText("Festival")).toBeInTheDocument();
    expect(await screen.findByText("2025-08-22 14:00")).toBeInTheDocument();
  });

  /**
   * Tests if the events page navigates to the event page when an event is clicked.
   * Arrange: Renders the events page.
   * Act: Clicks on the first event.
   * Assert: Ensures that the event page is navigated to with the correct event ID and the push function is called.
   */
  test("Navigates to event page when an event is clicked", () => {
    // Arrange
    render(<Events />);

    // Act
    const firstEvent = screen.getByText("Tech Conference 2025");
    fireEvent.click(firstEvent);

    // Assert
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith("/event/1");
  });
});
