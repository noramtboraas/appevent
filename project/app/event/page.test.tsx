import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import EventCard from "../components/eventCard";
import { Event } from "../types/event";
import useEvents from "../hooks/useEvents";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import "@testing-library/jest-dom";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

// Mocking the useAuth hook
jest.mock("../hooks/useAuth", () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Mocking lucide-react icons
jest.mock("lucide-react", () => ({
  X: jest.fn(),
}));

// Mocking the useEvents hook
jest.mock("../hooks/useEvents", () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Mocking Next.js useRouter:
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
  })),
}));

const mockEvent: Event = {
  id: "1",
  title: "Sample Event",
  type: "Workshop",
  date: "2025-02-20",
  time: "10:00 AM",
  location: "Room 101",
  owner: "1",
  ownerName: "John Doe",
  ownerEmail: "john@gmail.com",
  participants: [],
  comments: []
};

describe("EventCard", () => {
  // Mock the register and unregister functions, and the user data
  const mockRegister = jest.fn();
  const mockUnregister = jest.fn();
  const mockDelete = jest.fn();
  const mockUser = jest.fn();
  const mockPush = jest.fn();

  /**
   * Runs before each test:
   * - Mocks the 'useEvents' hook to return the mock register and unregister functions.
   * - Mocks the 'useAuth' hook to return the mock user data.
   */
  beforeEach(() => {
    (useEvents as jest.Mock).mockReturnValue({
      register: mockRegister,
      unregister: mockUnregister,
      deleteEvent: mockDelete,
    });
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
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
   * Tests if the event card renders correctly.
   * - Act: Renders the event card with mock event data.
   * - Assert: Ensures that the event details are displayed correctly.
   */
  test("should render event details", () => {
    // Act
    render(<EventCard event={mockEvent} />);

    // Assert
    expect(screen.getByText("Sample Event")).toBeInTheDocument();
    expect(screen.getByText("Workshop")).toBeInTheDocument();
    expect(screen.getByText("2025-02-20")).toBeInTheDocument();
    expect(screen.getByText("10:00 AM")).toBeInTheDocument();
    expect(screen.getByText("Room 101")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("john@gmail.com")).toBeInTheDocument();
  });

  /**
   * Tests if the button changes when registering to an event.
   * - Arrange: Renders the event card with mock event data and mocks the register function.
   * - Act: Render the event card and click the "Register" button.
   * - Assert: Ensures that the button text changes to "Unregister" and the register function is called.
   */
  test("button changes when registering to an event", async () => {
    // Arrange
    const mockRegister = jest
      .fn()
      .mockResolvedValue({ success: true, message: "Registered successfully" });
    (useEvents as jest.Mock).mockReturnValue({
      register: mockRegister,
    });
    render(<EventCard event={mockEvent} />);

    // Act
    fireEvent.click(screen.getByText("Register"));

    // Assert
    await waitFor(() => {
      expect(screen.getByText("Unregister")).toBeInTheDocument();
    });
    expect(mockRegister).toHaveBeenCalledWith(mockEvent.id);
  });

  /**
   * Tests if the button changes when unregistering from an event and the unregister function is called.
   * - Arrange: Renders the event card with mock event data and mocks the register and unregister functions, then clicks the "Register" button so that the button changes to "Unregister".
   * - Act: Click the "Unregister" button.
   * - Assert: Ensures that the button text changes to "Register" and the unregister function is called.
   */
  test("button changes when unregistering from an event", async () => {
    // Arrange
    const mockUnregister = jest.fn().mockResolvedValue({
      success: true,
      message: "Unregistered successfully",
    });
    const mockRegister = jest
      .fn()
      .mockResolvedValue({ success: true, message: "Registered successfully" });
    (useEvents as jest.Mock).mockReturnValue({
      register: mockRegister,
      unregister: mockUnregister,
    });
    render(<EventCard event={mockEvent} />);
    fireEvent.click(screen.getByText("Register"));
    await waitFor(() => {
      expect(screen.getByText("Unregister")).toBeInTheDocument();
    });

    // Act
    fireEvent.click(screen.getByText("Unregister"));

    // Assert
    await waitFor(() => {
      expect(screen.getByText("Register")).toBeInTheDocument();
    });
    expect(mockUnregister).toHaveBeenCalledWith(mockEvent.id);
  });

  /**
   * Tests if the button shows "Reigster" when user is not in participants.
   * - Arrange: Mocks the event data with an empty participants list and the user
   * - Act: Renders the event card.
   * - Assert: Ensures that the button text is "Register".
   */
  test("button shows 'Register' when userId is not in participants", async () => {
    // Arrange
    const mockEventWithoutUser = {
      ...mockEvent,
      participants: [] as any,
    };
    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId" },
    });

    // Act
    render(<EventCard event={mockEventWithoutUser} />);

    // Assert
    expect(screen.getByText("Register")).toBeInTheDocument();
  });

  /**
   * Tests if the button shows "Unregister" when user is in participants.
   * - Arrange: Mocks the event data with a participants list containing the user and the user data.
   * - Act: Renders the event card.
   * - Assert: Ensures that the button text is "Unregister".
   */
  test("button shows 'Unregister' when userId is in participants", async () => {
    // Arrange
    const mockEventWithUser = {
      ...mockEvent,
      participants: [{ id: "mockUserId" }] as any,
    };
    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId" },
    });

    // Act
    render(<EventCard event={mockEventWithUser} />);

    // Assert
    expect(screen.getByText("Unregister")).toBeInTheDocument();
  });

  /**
   * Tests if the register and unregister buttons is not visible when the user is the owner of the event.
   * - Arrange: Mocks the event data with the user as the owner and the user data.
   * - Act: Renders the event card.
   * - Assert: Ensures that the button is not visible.
   */
  test("buttons is not visible when user is the owner", async () => {
    // Arrange
    const mockEventWithOwner = {
      ...mockEvent,
      owner: "mockUserId",
      participants: [] as any,
    };
    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId" },
    });
    (useEvents as jest.Mock).mockReturnValue({
      register: jest.fn(),
      unregister: jest.fn(),
    });

    // Act
    render(<EventCard event={mockEventWithOwner} />);

    // Assert
    expect(screen.queryByText("Register")).toBeNull();
    expect(screen.queryByText("Unregister")).toBeNull();
  });

  /**
   * Tests if the register button is visible when the user is not the owner of the event.
   * - Arrange: Mocks the event data with a different owner and the user data.
   * - Act: Renders the event card.
   * - Assert: Ensures that the button is visible.
   */
  test("register button is visible when user is not the owner", async () => {
    // Arrange
    const mockEventWithoutOwner = {
      ...mockEvent,
      owner: "otherUserId",
      participants: [] as any,
    };
    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId" },
    });

    // Act
    render(<EventCard event={mockEventWithoutOwner} />);

    // Assert
    expect(screen.getByText("Register")).toBeInTheDocument();
  });

  /**
   * Tests if the delete and edit buttons are not visible when the user is not the owner of the event.
   *
   * - Arrange: Mocks the event data with the user as the owner and the user data.
   * - Act: Renders the event card.
   * - Assert: Ensures that the delete button is visible.
   */
  test("delete and edit buttons is visible when user is the owner", async () => {
    // Arrange
    const mockEventWithOwner = {
      ...mockEvent,
      owner: "mockUserId",
      participants: [] as any,
    };
    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId" },
    });

    // Act
    render(<EventCard event={mockEventWithOwner} />);

    // Assert
    expect(screen.getByTestId("delete-event")).toBeInTheDocument();
    expect(screen.queryByTestId("edit-event")).toBeInTheDocument();
  });

  /**
   * Test if user is able to delete an event and navigated to events page.
   * - Arrange: Mocks the event data with the user as the owner and the user data.
   * - Act: Renders the event card and clicks the delete button.
   * - Assert: Ensures that the delete function is called and the user is navigated to the events page.
   */
  test("delete event navigates to events page", async () => {
    // Arrange
    const mockEventWithOwner = {
      ...mockEvent,
      owner: "mockUserId",
      participants: [] as any,
    };
    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId" },
    });
    const mockDelete = jest
      .fn()
      .mockResolvedValue({ success: true, message: "Deleted successfully" });

    (useEvents as jest.Mock).mockReturnValue({
      deleteEvent: mockDelete,
    });

    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId" },
    });

    // Act
    render(<EventCard event={mockEventWithOwner} />);
    fireEvent.click(screen.getByTestId("delete-event"));

    // Assert
    expect(mockDelete).toHaveBeenCalledWith(mockEvent.id);
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/created_events"));
  });

  /**
   * Test if delete button is visible if user is an admin.
   * - Arrange: Mocks the event data with the user as an admin and the user data.
   * - Act: Renders the event card.
   * - Assert: Ensures that the delete button is visible.
   */
  test("delete button is visible if user is an admin", async () => {
    // Arrange
    const mockEventWithOwner = {
      ...mockEvent,
      owner: "otherUserId",
      participants: [] as any,
    };
    (useAuth as jest.Mock).mockReturnValue({
      user: { uid: "mockUserId", isAdmin: true },
    });

    // Act
    render(<EventCard event={mockEventWithOwner} />);

    // Assert
    expect(screen.getByTestId("delete-event")).toBeInTheDocument();
  })
});
