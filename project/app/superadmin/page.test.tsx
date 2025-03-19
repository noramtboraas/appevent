import React from "react";
import { render, waitFor, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom";
import useAuth from "../hooks/useAuth";
import Superadmin from "./page";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

// Mock 'lucide-react' to avoid import errors
jest.mock("lucide-react", () => ({
  MdAdd: () => null,
  MdDelete: () => null,
}));

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

const mockUsers = [
  {
    uid: "user1",
    name: "Alice",
    email: "alice@gmail.com",
    isAdmin: false,
  },

  {
    uid: "user2",
    name: "Bob",
    email: "bob@gmail.com",
    isAdmin: true,
  },
];

// Mock authentication hook
jest.mock("../hooks/useAuth", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    setAdmin: jest.fn(),
    users: mockUsers,
    setUsers: jest.fn(),
  })),
}));

describe("Superadmin Page", () => {
  const mockSetAdmin = jest.fn();

  /**
   * Runs before each test:
   * - Mocks the 'useAuth' hook to return the mock login function.
   */
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({ setAdmin: mockSetAdmin });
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
   * Test: Renders a list of users.
   * Act: Render the Superadmin page.
   * Assert: Expect only the admin user to be displayed.
   */
  test("Renders a list of users", async () => {
    // Act
    render(<Superadmin />);

    // Assert
    waitFor(() => {
      expect(screen.getByText("Alice")).not.toBeInTheDocument();
      expect(screen.getByText("Bob")).toBeInTheDocument();
    });
  });

  /**
   * Test: Makes a user an admin.
   * - Arrange: Mock the 'setAdmin' function to return a successful response.
   * - Act: Render the Superadmin page and click the 'Make Admin' button and select a user from the popup list.
   * - Assert: Expect the 'setAdmin' function to be called with the correct user ID and that the user is added to the list of admins.
   */
  test("Makes a user an admin", async () => {
    // Arrange
    mockSetAdmin.mockResolvedValueOnce({
      success: true,
      message: "User is now an admin",
    });
    (useAuth as jest.Mock).mockReturnValue({ setAdmin: mockSetAdmin });

    // Act
    render(<Superadmin />);
    const makeAdminButton = screen.getByTestId("add-admin");
    makeAdminButton.click();
    waitFor(() => {
      const user1 = screen.getByText("Alice");
      user1.click();
      const clostButton = screen.getByTestId("close-popup");
      clostButton.click();
    });

    // Assert
    waitFor(() => {
      expect(screen.getByText("Bob")).toBeInTheDocument();
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(mockSetAdmin).toHaveBeenCalledWith("user1", true);
    });
  });
});
