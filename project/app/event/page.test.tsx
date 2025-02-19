import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import EventCard, { EventType } from "../components/eventCard";
import useEvents from "../hooks/useEvents";
import useAuth from "../hooks/useAuth";
import "@testing-library/jest-dom";

// Mocking the useAuth hook
jest.mock("../hooks/useAuth", () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Mocking the useEvents hook
jest.mock("../hooks/useEvents", () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe("EventCard", () => {
  const mockEvent: EventType = {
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
  };

  // Mock the register and unregister functions
  const mockRegister = jest.fn();
  const mockUnregister = jest.fn();
  const mockUser = jest.fn();

  /**
   * Runs before each test:
   * - Mocks the 'useEvents' hook to return the mock register and unregister functions.
   * - Mocks the 'useAuth' hook to return the mock user data.
   */
  beforeEach(() => {
    (useEvents as jest.Mock).mockReturnValue({
      register: mockRegister,
      unregister: mockUnregister,
    });
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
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
   * Tests if the button is not visible when the user is the owner of the event.
   * - Arrange: Mocks the event data with the user as the owner and the user data.
   * - Act: Renders the event card.
   * - Assert: Ensures that the button is not visible.
   */
  test("button is not visible when user is the owner", async () => {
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
   * Tests if the button is visible when the user is not the owner of the event.
   * - Arrange: Mocks the event data with a different owner and the user data.
   * - Act: Renders the event card.
   * - Assert: Ensures that the button is visible.
   */
  test("button is visible when user is not the owner", async () => {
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
});
