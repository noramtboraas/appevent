import React from "react";
import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import CreateEvent from "./page";
import useAuth from "../hooks/useAuth";

// Mock the AlertTriangle icon so that we do not render the actual SVG during tests
jest.mock("lucide-react", () => ({
  AlertTriangle: () => <svg data-testid="alert-triangle" />,
}));

// Mock next/navigation to provide a fake router with a push function, which is desired
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock the header component so our tests focus solely on createEvent
jest.mock("../components/header", () => () => <div>Header</div>);

// Mock the useAuth hook to always return a dummy user.
jest.mock("../hooks/useAuth", () => ({
  __esModule: true,
  default: jest.fn(),
}));


// TEST SUITE FOR CREATE EVENT COMPONENT
describe("CreateEvent Component", () => {
  /**
   * Before each test, we:
   * - Mock the useAuth hook to return a valid user
   * - Clear any previous mock calls
   */
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({ user: { email: "test@example.com" } });
    jest.clearAllMocks();
  });

  /**
   * Test: Renders the create event form
   * - Arrange: Render the CreateEvent component
   * - Assert: Verify that the header, page title, form fields (Title, Description, Event Type, Date, Location) and the submit button are present
   */
  test("Renders create event form", () => {
    const { container } = render(<CreateEvent />);

    // Check that the Header component is rendered
    expect(screen.getByText("Header")).toBeInTheDocument();

    // Check for the page title
    expect(screen.getByRole("heading", { name: /Create Event/i })).toBeInTheDocument();

    // Check for the title input field
    expect(screen.getByPlaceholderText("Enter event title")).toBeInTheDocument();

    // Check for the description text area
    expect(screen.getByPlaceholderText("Enter event description")).toBeInTheDocument();

    // Check for the event type select by verifying its default option
    expect(screen.getByText("Select Event Type")).toBeInTheDocument();

    // Check for the Date input field
    const dateInput = container.querySelector('input[type="date"]');
    expect(dateInput).toBeInTheDocument();

    // Check for the location select by verifying its default option
    expect(screen.getByText("Select Event Location")).toBeInTheDocument();

    // Check for the submit button
    expect(screen.getByRole("button", { name: /Register Event/i })).toBeInTheDocument();
  });

  /**
   * Test: Displays error messages on empty form submission
   * - Arrange: Render the createEvent component
   * - Act: Click the Register Event button without filling any fields
   * - Assert: Verify that error messages for title, description, event type, Date, and location are shown
   */
  test("Shows error messages on empty form submission", async () => {
    const { container } = render(<CreateEvent />);

    //Click the submit button without any input
    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    //Verify each required error message appears
    expect(await screen.findByText("Title is required")).toBeInTheDocument();
    expect(await screen.findByText("Description is required")).toBeInTheDocument();
    expect(await screen.findByText("Event type is required")).toBeInTheDocument();
    expect(await screen.findByText("Date is required")).toBeInTheDocument();
    expect(await screen.findByText("Location is required")).toBeInTheDocument();
  });

  /**
   * Test: Displays error for missing custom event type when "Other" is selected
   * - Arrange: Render the component, fill title, description, date, and Location
   * - Act: Select "Other" for Event Type without filling the custom event type
   * - Assert: Verify that "Custom event type is required." error is displayed
   */
  test("Shows error message for missing custom event type when type is Other", async () => {
    const { container } = render(<CreateEvent />);

    // Fill in title and description
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Test Event" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "Event description" },
    });

    // Select "Other" for event type
    const eventTypeSelect = screen.getByText("Select Event Type").closest("select");
    fireEvent.change(eventTypeSelect as HTMLElement, { target: { value: "Other" } });

    // Fill in the date field using the date input
    const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-03-10" } });

    // For location, select a valid option
    const locationSelect = screen.getByText("Select Event Location").closest("select");
    fireEvent.change(locationSelect as HTMLElement, { target: { value: "Oslo" } });

    // Act: Click the submit button
    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert: Verify that the error message for custom event type is shown
    expect(await screen.findByText("Custom event type is required")).toBeInTheDocument();
  });

  /**
   * Test: Displays error for missing custom location when "Other" is selected
   * - Arrange: Render the component, fill Title, Description, Event Type (valid option), and Date
   * - Act: Select "Other" for Location without filling the custom location.
   * - Assert: Verify that "Custom location is required" error is displayed.
   */
  test("Shows error message for missing custom location when location is Other", async () => {
    const { container } = render(<CreateEvent />);

    // Fill in Title and Description.
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Test Event" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "Event description" },
    });

    // For Event Type, select a valid option (e.g., "Conference").
    const eventTypeSelect = screen.getByText("Select Event Type").closest("select");
    fireEvent.change(eventTypeSelect as HTMLElement, { target: { value: "Conference" } });

    // Fill in the Date field.
    const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-03-10" } });

    // Select "Other" for Location.
    const locationSelect = screen.getByText("Select Event Location").closest("select");
    fireEvent.change(locationSelect as HTMLElement, { target: { value: "Other" } });

    // Act: Click the submit button.
    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Assert: Verify that the error message for custom location is shown.
    expect(await screen.findByText("Custom location is required")).toBeInTheDocument();
  });

  /**
   * Test: Successfully creates an event with valid (non-custom) inputs.
   * - Arrange: Render the component, fill in valid values for Title, Description,
   *   Event Type (not "Other"), Date, and Location (not "Other").
   * - Act: Click the "Register Event" button.
   * - Assert: Verify that the success message appears and the form fields are reset.
   */
  test("Creates event successfully with valid input", async () => {
    const { container } = render(<CreateEvent />);

    // Fill in the title field
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Valid Event" },
    });
    // Fill in the description field
    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "A valid event description" },
    });
    // Select a valid event type
    const eventTypeSelect = screen.getByText("Select Event Type").closest("select");
    fireEvent.change(eventTypeSelect as HTMLElement, { target: { value: "Workshop" } });
    // Fill in the date field
    const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-04-20" } });
    // Select a valid location
    const locationSelect = screen.getByText("Select Event Location").closest("select");
    fireEvent.change(locationSelect as HTMLElement, { target: { value: "Oslo" } });

    // Click the submit button
    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    // Verify that the success message is displayedf
    expect(await screen.findByText("Event created successfully!")).toBeInTheDocument();

    // Also confirm that the title and description fields are reset
    expect(screen.getByPlaceholderText("Enter event title")).toHaveValue("");
    expect(screen.getByPlaceholderText("Enter event description")).toHaveValue("");

    // Verify that the date input is cleared
    expect(dateInput.value).toBe("");
  });

  /**
   * Test: Successfully creates an event with custom event type and custom location.
   * - Arrange: Render the component, fill in valid title, description, and date. Select "Other" for both Event Type and Location and fill in the custom fields
   * - Act: Click the "Register Event" button
   * - Assert: Verify that the success message appears
   */
  test("Creates event successfully with custom event type and custom location", async () => {
    const { container } = render(<CreateEvent />);

    // Fill in the title
    fireEvent.change(screen.getByPlaceholderText("Enter event title"), {
      target: { value: "Custom Event" },
    });
    // Fill in the description field
    fireEvent.change(screen.getByPlaceholderText("Enter event description"), {
      target: { value: "Description for custom event" },
    });
    // Select "Other" for Event type
    const eventTypeSelect = screen.getByText("Select Event Type").closest("select");
    fireEvent.change(eventTypeSelect as HTMLElement, { target: { value: "Other" } });

    // Wait for the custom event type input to appear and fill it in
    const customEventTypeInput = await screen.findByPlaceholderText("Enter your custom event type");
    fireEvent.change(customEventTypeInput, { target: { value: "Custom Workshop" } });

    // Fill in the date field
    const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: "2025-05-15" } });

    // Select "Other" for location
    const locationSelect = screen.getByText("Select Event Location").closest("select");
    fireEvent.change(locationSelect as HTMLElement, { target: { value: "Other" } });

    // Wait for the custom location input to appear and fill it in
    const customLocationInput = await screen.findByPlaceholderText("Enter your custom location");
    fireEvent.change(customLocationInput, { target: { value: "Custom City" } });

    // Click the submit button
    fireEvent.click(screen.getByRole("button", { name: /Register Event/i }));

    //Verify that the success message is displayed
    expect(await screen.findByText("Event created successfully!")).toBeInTheDocument();
  });
});

// Comment to mark this as latest version