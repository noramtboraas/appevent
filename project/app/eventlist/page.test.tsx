import { render, screen, fireEvent } from "@testing-library/react";
import { useRouter } from "next/navigation";
import EventListPage from "../eventlist/page";

// Mock Next.js useRouter
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

describe("EventListPage", () => {
  let pushMock: jest.Mock;

  /**
   * Sets up mock implementations before each test.
   * - Mocks 'useRouter' to return a mock push function.
   * - Ensures each test starts with a fresh mock.
   */
  beforeEach(() => {
    pushMock = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push: pushMock });

    // Render the EventListPage component before each test
    render(<EventListPage />);
  });

  /**
   * Tests whether the event list is rendered correctly.
   *
   * - **Arrange:** Render the 'EventListPage' component.
   * - **Act:** Find all event items in the list.
   * - **Assert:** Ensure that at least one event is displayed.
   */
  test("Renders a list of events", () => {
    // Act: Find all elements that represent events
    const eventItems = screen.getAllByRole("listitem");

    // Assert: Check that there is at least one event in the list
    expect(eventItems.length).toBeGreaterThan(0);
  });

  /**
   * Tests whether clicking an event navigates the user to the correct event page.
   *
   * - **Arrange:** Locate the first event item in the list.
   * - **Act:** Simulate clicking the first event.
   * - **Assert:** Ensure that 'router.push' is called with the expected event ID.
   */
  test("Navigates to event page when an event is clicked", () => {
    // Arrange: Locate the first event item in the list
    const eventItems = screen.getAllByRole("listitem");
    const firstEvent = eventItems[0];

    // Act: Simulate a user clicking on the first event
    fireEvent.click(firstEvent);

    // Assert: Verify that 'router.push' was called once with a valid event ID
    expect(pushMock).toHaveBeenCalledTimes(1);
    expect(pushMock).toHaveBeenCalledWith(expect.stringMatching(/\/eventmain\/\d+/));
  });
});
