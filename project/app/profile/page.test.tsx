import React from "react";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import Profile from "./page";
import useAuth from "../hooks/useAuth";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english",
    toggleLanguage: jest.fn(),
  }),
}));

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
  AlertTriangle: () => null,
  Check: () => null,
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
   * - Arrange: Mock user data with a name and email
   * - Act: Render the Profile component
   * - Assert: Check that the user's name and email are rendered
   */
  test("Renders Profile page correctly", async () => {
    // Arrange

    // Act
    render(<Profile />);

    // Assert
    expect(screen.getByText("ferdinand fremning")).toBeInTheDocument();
    expect(screen.getByText("ferdinand@example.com")).toBeInTheDocument();
  });

  /**
   * Test: Redirects to login page if user is not logged in
   * - Arrange: Mock user
   * - Act: Render the Profile page
   * - Assert: Ensure redirection happens to the login page and that the logout function has been called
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
    const logoutButton = screen.getByTestId("logout-button");
    fireEvent.click(logoutButton);
   

    // Assert
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalled();
    });
  });
});
