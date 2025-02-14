import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Profile from "./page";
import useAuth from "../hooks/useAuth";
import "@testing-library/jest-dom";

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

describe("Profile Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Tests that the Profile page renders correctly with user data.
   * - Arrange: Mock the useAuth hook to return a user object.
   * - Act: Render the Profile page.
   * - Assert: Check if the user's name and email are displayed.
   */
  test("Renders Profile page correctly", async () => {
    // Arrange
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: "ferdinand fremning", email: "ferdinand@example.com" },
    });

    // Act
    render(<Profile />);

    // Assert
    expect(await screen.findByText("ferdinand fremning")).toBeInTheDocument();
    expect(
      await screen.findByText("ferdinand@example.com")
    ).toBeInTheDocument();
  });

  /**
   * Tests that the Profile page redirects to the login page if the user is not logged in.
   *
   * - Arrange: Mock the useAuth hook to return a null user object.
   * - Act: Render the Profile page.
   * - Assert: Check if the page redirects to the login page.
   */
  test("Redirects to login page if user logs out", async () => {
    // Arrange
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: "ferdinand fremning", email: "ferdinand@example.com" },
    });

    // Act
    render(<Profile />);
    fireEvent.click(screen.getByText("Log out"));

    // Assert
    expect(mockPush).toHaveBeenCalledWith("/login");
  });
});
