import React from "react";
import { render, fireEvent, screen, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Login from "./page";
import useAuth from "../hooks/useAuth";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

// Mocking lucide-react icons
jest.mock("lucide-react", () => ({
  EyeIcon: () => null,
  EyeOffIcon: () => null,
  AlertTriangle: () => null,
}));

// Mocking next/router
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

describe("Login Page", () => {
  const mockLogin = jest.fn();

  /**
   * Runs before each test:
   * - Mocks the 'useAuth' hook to return the mock login function.
   */
  beforeEach(() => {
   (useAuth as jest.Mock).mockReturnValue({
    user: null,
    login: mockLogin,
  });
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

  test("Renders login form", () => {
    render(<Login />);

    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
    const loginButton = screen.getByTestId("login-button");
    expect(loginButton).toBeInTheDocument();
  });

  /**
   * Tests the error messages displayed when email field is empty.
   * - Arrange: Renders the login form.
   * - Act: Clicks the login button without entering any values.
   * - Assert: Expects the error messages to be displayed.
   */
  test("Shows error messages when email is empty", async () => {
    // Arrange
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password" },
    });

    const loginButton = screen.getByTestId("login-button");
    fireEvent.click(loginButton);
    
    // Assert
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
  });

  /**
   * Tests the error messages displayed when password field is empty.
   * - Arrange: Renders the login form.
   * - Act: Clicks the login button without entering any values.
   * - Assert: Expects the error messages to be displayed.
   */
  test("Shows error messages when password is empty", async () => {
    // Arrange
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@email.com" },
    });
    const loginButton = screen.getByTestId("login-button");
    fireEvent.click(loginButton);

    // Assert
    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

  /**
   * Tests if the login function is called when the form is filled correctly.
   * - Arrange: Renders the login form and mocks the login function.
   * - Act: Fills the form with valid values and clicks the login button.
   * - Assert: Expects the login function to be called.
   */
  test("Calls login function on valid input", async () => {
    // Arrange
    mockLogin.mockResolvedValue({ success: true });
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });

    const loginButton = screen.getByTestId("login-button");
    fireEvent.click(loginButton);

    // Assert
    expect(mockLogin).toHaveBeenCalled();
  });

  /**
   * Tests if the page redirects to the home page on successful login.
   * - Arrange: Renders the login form and mocks the login function.
   * - Act: Fills the form with valid values and clicks the login button.
   * - Assert: Expects the page to redirect to the home page.
   */
  test("Redirects to home on successful login", async () => {
    // Arrange
    mockLogin.mockResolvedValue({ success: true });
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    const loginButton = screen.getByTestId("login-button");
    fireEvent.click(loginButton);

    // Assert
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalled();
    });
  });

  /**
   * Tests the error messages displayed on invalid email input.
   * - Arrange: Renders the login form and mocks the login function.
   * - Act: Fills the form with invalid values and clicks the login button.
   * - Assert: Expects the error messages to be displayed.
   */
  test("Shows 'Invalid email' message on failed login", async () => {
    // Arrange
    mockLogin.mockResolvedValue({ success: false, message: "Invalid email" });
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "invalid.email.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    const loginButton = screen.getByTestId("login-button");
    fireEvent.click(loginButton);

    // Assert
    expect(await screen.findByText("Invalid email")).toBeInTheDocument();
  });

  /**
   * Tests the error messages displayed on not found user.
   * - Arrange: Renders the login form and mocks the login function.
   * - Act: Fills the form with valid values and clicks the login button.
   * - Assert: Expects the error messages to be displayed.
   */
  test("Shows 'User not found' message on failed login", async () => {
    // Arrange
    mockLogin.mockResolvedValue({ success: false, message: "User not found" });
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    const loginButton = screen.getByTestId("login-button");
    fireEvent.click(loginButton);

    // Assert
    expect(await screen.findByText("User not found")).toBeInTheDocument();
  });

  /**
   * Tests the error messages displayed on wrong password.
   * - Arrange: Renders the login form and mocks the login function.
   * - Act: Fills the form with valid values and clicks the login button.
   * - Assert: Expects the error messages to be displayed.
   */
  test("Shows 'Wrong password' message on failed login", async () => {
    // Arrange
    mockLogin.mockResolvedValue({ success: false, message: "Wrong password" });
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password1234" },
    });
    const loginButton = screen.getByTestId("login-button");
    fireEvent.click(loginButton);

    // Assert
    expect(await screen.findByText("Wrong password")).toBeInTheDocument();
  });
});

