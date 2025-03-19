import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { useRouter } from "next/navigation";
import Events from "./page";
import useEvents from "../hooks/useEvents";
import "@testing-library/jest-dom";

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
  {
    id: "2",
    title: "Music Festival",
    date: "2025-08-22",
    time: "14:00",
    owner: "user456",
    ownerName: "Bob Smith",
    ownerEmail: "bob@example.com",
    type: "Festival",
    location: "Oslo",
    isExclusive: false,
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
   */
  beforeEach(() => {
    (useEvents as jest.Mock).mockReturnValue({
      allEvents: mockEvents,
    });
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
   * Tests if the events page renders correctly.
   * - Arrange: Renders the events page.
   * - Assert: Ensures that the events are rendered with the correct data and icons.
   */
  test("Renders a list of events with correct data", async () => {
    // Arrange
    render(<Events />);
    screen.debug();

    // Assert
    expect(await screen.findByText("Tech Conference 2025")).toBeInTheDocument();
    expect(await screen.findByText("Alice Johnson")).toBeInTheDocument();
    expect(await screen.findByText("Conference")).toBeInTheDocument();
    expect(await screen.findByText("2025-06-15 09:00")).toBeInTheDocument();

    expect(await screen.findByText("Music Festival")).toBeInTheDocument();
    expect(await screen.findByText("Bob Smith")).toBeInTheDocument();
    expect(await screen.findByText("Festival")).toBeInTheDocument();
    expect(await screen.findByText("2025-08-22 14:00")).toBeInTheDocument();

    const exclusiveIcon = await screen.findByTestId("exclusive-icon");
    const publicIcon = await screen.findByTestId("public-icon");

    expect(exclusiveIcon).toBeInTheDocument();
    expect(publicIcon).toBeInTheDocument();
  });

  /**
   * Tests if the events page renders the correct number of events per location.
   * - Arrange: Renders the events page.
   * - Assert: Ensures that the event counts are rendered correctly.
   */
  test("Renders a list of checkboxes with correct data", async () => {
    // Act
    render(<Events />);

    // Assert
    expect(await screen.findByText("Trondheim (1)")).toBeInTheDocument();
    expect(await screen.findByText("Oslo (1)")).toBeInTheDocument();
    expect(await screen.findByText("Bergen (0)")).toBeInTheDocument();
    expect(await screen.findByText("Stavanger (0)")).toBeInTheDocument();
    expect(await screen.findByText("Fredrikstad (0)")).toBeInTheDocument();
    expect(await screen.findByText("Tromsø (0)")).toBeInTheDocument();
    const otherElements = await screen.findAllByText(/Other \(\d+\)/);
    expect(otherElements[0]).toHaveTextContent("Other (0)");
    
  });

  /**
   * Tests if the events page filters events by location.
   * - Arrange: Renders the events page.
   * - Act: Clicks on the Oslo checkbox.
   * - Assert: Ensures that the Music Festival event is displayed and the Tech Conference 2025 event is not displayed.
   */
  test("Filters events by location", async () => {
    // Arrange
    render(<Events />);

    // Act
    const osloCheckbox = screen.getByRole("checkbox", { name: /Oslo \(1\)/i });
    fireEvent.click(osloCheckbox);

    // Assert
    expect(await screen.findByText("Music Festival")).toBeInTheDocument();
    expect(screen.queryByText("Tech Conference 2025")).not.toBeInTheDocument();
  });

  /**
   * Tests if the events page navigates to the event page when an event is clicked.
   * - Arrange: Renders the events page.
   * - Act: Clicks on the first event.
   * - Assert: Ensures that the event page is navigated to with the correct event ID and the push function is called.
   */
  test("Navigates to event page when an event is clicked", () => {
    // Arrange
    render(<Events />);

    // Act
    const firstEvent = screen.getByText("Tech Conference 2025");
    fireEvent.click(firstEvent);

    // Assert
    expect(mockPush).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith("/event/1");
  });
});
