import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { useRouter } from "next/navigation";
import AttendingEvents from "./page";
import "@testing-library/jest-dom";

// Mocking Next.js useRouter:
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
  })),
}));

//Mock event data (only arranged events to match the component's logic)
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
    registeredEvents: mockArrangedEvents, // Only arranged events are being tested here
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
  const mockPush = jest.fn(); // Mock function for page navigation

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
  });

  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  /**
   * Test: Ensures that the MyEvents page correctly renders arranged events.
   * Steps:
   * 1. Render the MyEvents page
   * 2. Check if both test events appear in the document
   */
  test("Renders a list of arranged events", async () => {
    // Render the component
    render(<AttendingEvents />);

    // Expect both test events to be displayed
    expect(await screen.findByText("Tech Conference 2025")).toBeInTheDocument();
    expect(await screen.findByText("Music Festival")).toBeInTheDocument();
  });

  /**
   * Test: Clicking on an event should navigate to the event details page.
   * Steps:
   * 1. Render the MyEvents page
   * 2. Simulate clicking on the first event
   * 3. Ensure the router's push function is called with the correct event URL
   */
  test("Navigates to event page when an event is clicked", () => {
    // Render the component
    render(<AttendingEvents />);

    // Simulate a click on the first event
    const firstEvent = screen.getByText("Tech Conference 2025");
    fireEvent.click(firstEvent);

    // Ensure navigation is triggered with the correct event ID
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith("./events/event/1");
  });
});
