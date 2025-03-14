import React from "react";
import {
  render,
  fireEvent,
  screen,
  waitFor,
  cleanup,
  act,  // Import act from testing-library/react
} from "@testing-library/react";
import "@testing-library/jest-dom";
import Profile from "./page";
import useAuth from "../hooks/useAuth";

// Mock Next.js useRouter
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock authentication hook
jest.mock("../hooks/useAuth", () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Mock lucide-react icons
jest.mock("lucide-react", () => ({
  AlertTriangle: () => <svg data-testid="alert-triangle" />,
  Check: jest.fn(),
}));

describe("Profile Page", () => {
  const mockLogout = jest.fn();

  /**
   * Before each test, we:
   * - Mock the useAuth hook to return the user object
   */
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: "ferdinand fremning", email: "ferdinand@example.com" },
      logout: mockLogout,
    });
  });

  /**
   * After each test, we:
   * - Clear any previous mock calls
   * - Clean up the rendered component
   */
  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });

  /**
   * Test: Renders Profile page correctly
   * Arrange: Mock user data with a name and email
   * Act: Render the Profile component
   * Assert: Check that the user's name and email are rendered
   */
  test("Renders Profile page correctly", async () => {
    // Arrange
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: "ferdinand fremning", email: "ferdinand@example.com" },
      loading: false, // Ensure loading is false so the user is visible
      logout: mockLogout,
    });

    // Act
    render(<Profile />);

    // Assert
    expect(screen.getByText("ferdinand fremning")).toBeInTheDocument();
    expect(screen.getByText("ferdinand@example.com")).toBeInTheDocument();
  });

  /**
   * Test: Redirects to login page if user is not logged in
   * Arrange: Mock no user (logged out state)
   * Act: Render the Profile page
   * Assert: Ensure redirection happens to the login page and that the logout function has been called
   */
  test("Redirects to login page if user logs out", async () => {
    // Arrange
    (useAuth as jest.Mock).mockReturnValue({
      user: "test",
      loading: false,
      logout: mockLogout,
    });

    // Act
    render(<Profile />);
    await act(async () => {
      fireEvent.click(screen.getByText("Log out"));
    });

    // Assert
    expect(mockLogout).toHaveBeenCalled();
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/login"));
  });
});
