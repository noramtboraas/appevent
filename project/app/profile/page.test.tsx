import React from "react";
import { render, fireEvent, screen, waitFor } from "@testing-library/react";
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

describe("Profile Page", () => {
  const mockLogout = jest.fn();

  beforeEach(() => {
    // Ensure each test uses the mock logout
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: "ferdinand fremning", email: "ferdinand@example.com" },
      logout: mockLogout,
    });
  });

  afterEach(() => {
    jest.clearAllMocks(); // Reset mocks after each test to avoid cross-test contamination
  });

  test("Renders Profile page correctly", async () => {
    // Arrange: Mock user data
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: "ferdinand fremning", email: "ferdinand@example.com" },
      loading: false, // Ensure loading is false so the user is visible
      logout: mockLogout,
    });

    // Act: Render the Profile component
    render(<Profile />);

    // Assert: Check that the user's name and email are rendered
    expect(screen.getByText("ferdinand fremning")).toBeInTheDocument();
    expect(screen.getByText("ferdinand@example.com")).toBeInTheDocument();
  });

  test("Redirects to login page if user logs out", async () => {
    // Arrange: Mock no user (logged out state)
    (useAuth as jest.Mock).mockReturnValue({
      user: null,
      loading: false,
      logout: mockLogout,
    });

    // Act: Render the Profile page and click on the "Log out" button
    render(<Profile />);
    fireEvent.click(screen.getByText("Log out"));

    // Assert: Check if logout function was called
    expect(mockLogout).toHaveBeenCalled();

    // Assert: Ensure redirection happens
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/login"));
  });
});
