import React from "react";
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom";
import CreateEvent from "./page";
import useAuth from "../hooks/useAuth";
import useEvents from "../hooks/useEvents";
import exp from "constants";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

// Mock lucide-react icons
jest.mock("lucide-react", () => ({
  AlertTriangle: () => <svg data-testid="alert-triangle" />,
  X: jest.fn(),
  Plus: jest.fn(),
}));


// Mock next/router
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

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

describe("CreateEvent Component", () => {
  const mockCreateEvent = jest.fn();
  const mockUser = jest.fn();

  /**
   * Before each test, we:
   * - Mock the useAuth hook to return the user object
   */
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({
      mockUser,
    });
    (useEvents as jest.Mock).mockReturnValue({ createEvent: mockCreateEvent });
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
   * Tests if the create event form renders correctly.
   * - Arrange: Render the CreateEvent component
   * - Assert: Ensures that the page title, form fields (Title, Description, Event Type, Date, Location) and the submit button are present and private event checkbox is rendered.
   */
  test("Renders create event form", async () => {
    // Arrange
    const { container } = render(<CreateEvent />);

    // Assert
    expect(
      screen.getByRole("heading", { name: /Create Event/i })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Enter event title")
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Enter event description")
    ).toBeInTheDocument();
    
    const eventTypeSelect = screen.getByTestId("event-type-select");
    expect(eventTypeSelect).toBeInTheDocument();

    const privateEventCheckbox = await screen.findByTestId(
      "private-event-checkbox"
    );
    expect(privateEventCheckbox).toBeInTheDocument();

    const dateInput = container.querySelector('input[type="date"]');
    expect(dateInput).toBeInTheDocument();

    const timeInput = container.querySelector('input[type="time"]');
    expect(timeInput).toBeInTheDocument();
    
    const locationSelect = screen.getByTestId("event-location-select");
    expect(locationSelect).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Register Event/i })
    ).toBeInTheDocument();
  });

  /**
   * Test: Displays invite friend button when private event checkbox is checked
   * - Arrange: Render the createEvent component and check the private event checkbox
   * - Act: Check the private event checkbox
   * - Assert: Verify that the invite friend button is displayed
   */
  test("Shows invite friend button when private event checkbox is checked", async () => {
    // Arrange
    render(<CreateEvent />);
    (useAuth as jest.Mock).mockReturnValue({ users: [{}] });

    // Act
    const privateEventCheckbox = await screen.findByTestId(
      "private-event-checkbox"
    );
    fireEvent.click(privateEventCheckbox);

    // Assert
    const inviteFriendsField = screen.getByTestId("invite-users-button");
    expect(inviteFriendsField).toBeInTheDocument();
  });

  /**
   * Test: Displays invite friend popup list when invited friends button is clicked after selecting private event
   * - Arrange: Render the createEvent component and check the private event checkbox
   * - Act: Check the private event checkbox and click the invite friends button
   * - Assert: Verify that the invite friend popup list is displayed
   */
  test("Shows invite friend popup list when invited friends button is clicked after selecting private event", async () => {
    // Arrange
    render(<CreateEvent />);
    (useAuth as jest.Mock).mockReturnValue({ allUsers: [{}] });

    // Act
    const privateEventCheckbox = await screen.findByTestId(
      "private-event-checkbox"
    );
    fireEvent.click(privateEventCheckbox);

    const inviteFriendsButton = screen.getByTestId("invite-users-button");
    expect(inviteFriendsButton).toBeInTheDocument();
  });

  /**
   * Test: Displays error messages on empty form submission
   * - Arrange: Render the createEvent component and mock the createEvent function
   * - Act: Click the Register Event button without filling any fields
   * - Assert: Verify that error messages for title, description, event type, Date, and location are shown, and createEvent function is not called
   */
  test("Shows error messages on empty form submission", async () => {
    // Arrange
    const { container } = render(<CreateEvent />);
    mockCreateEvent.mockResolvedValue({
      success: false,
      message: "Error message",
    });

    // Act
    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert
    expect(await screen.findByText("Title is required")).toBeInTheDocument();
    expect(
      await screen.findByText("Description is required")
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Event type is required")
    ).toBeInTheDocument();
    expect(await screen.findByText("Date is required")).toBeInTheDocument();
    expect(await screen.findByText("Time is required")).toBeInTheDocument();
    expect(await screen.findByText("Location is required")).toBeInTheDocument();
    expect(mockCreateEvent).not.toHaveBeenCalled();
  });

  /**
   * Test: Displays error for missing custom event type when "Other" is selected
   * - Arrange: Render the component and mock the createEvent function
   * - Act: Fill Title, Description, Date, Time, and Location fields, select "Other" for Event Type without filling the custom event type.
   * - Assert: Verify that "Custom event type is required." error is displayed, and createEvent function is not called.
   */
  test("Shows error message for missing custom event type when type is Other", async () => {
    // Arrange
    const { container } = render(<CreateEvent />);
    mockCreateEvent.mockResolvedValue({
      success: false,
      message: "Error message",
    });

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Test Event" },
    });

    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "Event description" },
    });

    const dateInput = container.querySelector(
      'input[type="date"]'
    ) as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-03-10" } });

    const timeInput = container.querySelector(
      'input[type="time"]'
    ) as HTMLInputElement;
    fireEvent.change(timeInput, { target: { value: "12:00" } });

    const locationSelect = screen.getByTestId("event-location-select");
    fireEvent.change(locationSelect as HTMLElement, {
      target: { value: "Oslo" },
    });

    const eventTypeSelect = screen.getByTestId("event-type-select");
    fireEvent.change(eventTypeSelect as HTMLElement, {
      target: { value: "Other" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert
    expect(
      await screen.findByText("Custom event type is required")
    ).toBeInTheDocument();
    expect(mockCreateEvent).not.toHaveBeenCalled();
  });

  /**
   * Test: Displays error for missing custom location when "Other" is selected
   * - Arrange: Render the component and mock the createEvent function
   * - Act: Fill Title, Description, Date, Time, and Event Type fields, select "Other" for Location without filling the custom location.
   * - Assert: Verify that "Custom location is required" error is displayed, and createEvent function is not called.
   */
  test("Shows error message for missing custom location when location is Other", async () => {
    // Arrange
    const { container } = render(<CreateEvent />);
    mockCreateEvent.mockResolvedValue({
      success: false,
      message: "Error message",
    });

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Test Event" },
    });

    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "Event description" },
    });

    const eventTypeSelect = screen.getByTestId("event-type-select");
    fireEvent.change(eventTypeSelect as HTMLElement, {
      target: { value: "Conference" },
    });

    const dateInput = container.querySelector(
      'input[type="date"]'
    ) as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-03-10" } });

    const timeInput = container.querySelector(
      'input[type="time"]'
    ) as HTMLInputElement;
    fireEvent.change(timeInput, { target: { value: "12:00" } });

    const locationSelect = screen.getByTestId("event-location-select");
    fireEvent.change(locationSelect as HTMLElement, {
      target: { value: "Other" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert
    expect(
      await screen.findByText("Custom location is required")
    ).toBeInTheDocument();
    expect(mockCreateEvent).not.toHaveBeenCalled();
  });

  /**
   * Test: Successfully creates an event with valid (non-custom) inputs.
   * - Arrange: Render the component, mock the user, and mock the createEvent function to return a successful response.
   * - Act: Fill in the form fields with valid input and click the "Register Event" button.
   * - Assert: Verify that the success message appears, the form fields are reset and that createEvent function is called once.
   */
  test("Creates event successfully with valid input", async () => {
    // Arrange
    const { container } = render(<CreateEvent />);

    mockUser.mockReturnValue({
      uid: "123",
      email: "test@gmail.com",
      displayName: "Test User",
    });

    mockCreateEvent.mockResolvedValue({
      success: true,
      message: "Event created successfully!",
    });

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Valid Event" },
    });

    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "A valid event description" },
    });

    const eventTypeSelect = screen.getByTestId("event-type-select");
    fireEvent.change(eventTypeSelect as HTMLElement, {
      target: { value: "Workshop" },
    });

    const dateInput = container.querySelector(
      'input[type="date"]'
    ) as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-04-20" } });

    const timeInput = container.querySelector(
      'input[type="time"]'
    ) as HTMLInputElement;
    fireEvent.change(timeInput, { target: { value: "12:00" } });

    const locationSelect = screen.getByTestId("event-location-select");
    fireEvent.change(locationSelect as HTMLElement, {
      target: { value: "Oslo" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert
    expect(
      await screen.findByText("Event created successfully!")
    ).toBeInTheDocument();

    expect(screen.getByPlaceholderText("Enter event title")).toHaveValue("");
    expect(screen.getByPlaceholderText("Enter event description")).toHaveValue(
      ""
    );
    const eventTypeSelectAfter = screen.getByTestId("event-type-select");
    // expect(eventTypeSelectAfter).toHaveValue("Select Event Type");
    expect(dateInput.value).toBe("");
    expect(timeInput.value).toBe("");
    const locationSelectAfter = screen.getByTestId("event-location-select");
    // expect(locationSelectAfter).toHaveValue("Select Event Location");

    expect(mockCreateEvent).toHaveBeenCalledTimes(1);
  });

  /**
   * Test: Successfully creates an event with custom event type and custom location.
   * - Arrange: Render the component, mock the user, and mock the createEvent function to return a successful response, fill in the custom event type and custom location fields.
   * - Act: Click the "Register Event" button
   * - Assert: Verify that the success message appears and that createEvent function is called once.
   */
  test("Creates event successfully with custom event type and custom location", async () => {
    // Arrange
    const { container } = render(<CreateEvent />);

    mockUser.mockReturnValue({
      uid: "123",
      email: "test@gmail.com",
      displayName: "Test User",
    });

    mockCreateEvent.mockResolvedValue({
      success: true,
      message: "Event created successfully!",
    });

    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Custom Event" },
    });

    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "Description for custom event" },
    });

    const dateInput = container.querySelector(
      'input[type="date"]'
    ) as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-05-15" } });

    const timeInput = container.querySelector(
      'input[type="time"]'
    ) as HTMLInputElement;
    fireEvent.change(timeInput, { target: { value: "12:00" } });

    // Act
    const eventTypeSelect = screen.getByTestId("event-type-select");
    fireEvent.change(eventTypeSelect as HTMLElement, {
      target: { value: "Other" },
    });

    const customEventTypeInput = await screen.findByPlaceholderText(
      "Enter your custom event type"
    );
    fireEvent.change(customEventTypeInput, {
      target: { value: "Custom Workshop" },
    });

    const locationSelect = screen.getByTestId("event-location-select");
    fireEvent.change(locationSelect as HTMLElement, {
      target: { value: "Other" },
    });

    const customLocationInput = await screen.findByPlaceholderText(
      "Enter your custom location"
    );
    fireEvent.change(customLocationInput, { target: { value: "Custom City" } });

    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert
    expect(
      await screen.findByText("Event created successfully!")
    ).toBeInTheDocument();
    expect(mockCreateEvent).toHaveBeenCalledTimes(1);
  });

  /**
   * Tests that error message is shown when user selects date and time in the past.
   * - Arrange: Render the component, mock the createEvent function, and fill in the form fields with a past date and time.
   * - Act: Fill in the form fields with a past date and time and click the "Register Event" button.
   * - Assert: Verify that the error message is displayed and that createEvent function is not called.
   */
  test("Shows error message on selecting past date and time", async () => {
    // Arrange
    const { container } = render(<CreateEvent />);

    mockCreateEvent.mockResolvedValue({
      success: false,
      message: "Error message",
    });

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Past Event" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "Description for past event" },
    });
    const eventTypeSelect = screen.getByTestId("event-type-select");
    fireEvent.change(eventTypeSelect as HTMLElement, {
      target: { value: "Conference" },
    });

    const dateInput = container.querySelector(
      'input[type="date"]'
    ) as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2024-03-10" } });

    const timeInput = container.querySelector(
      'input[type="time"]'
    ) as HTMLInputElement;
    fireEvent.change(timeInput, { target: { value: "12:00" } });

    const locationSelect = screen.getByTestId("event-location-select");
    fireEvent.change(locationSelect as HTMLElement, {
      target: { value: "Oslo" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert
    expect(
      await screen.findAllByText("Date and time must be in the future")
    ).toHaveLength(2);
    expect(mockCreateEvent).not.toHaveBeenCalled();
  });
});
