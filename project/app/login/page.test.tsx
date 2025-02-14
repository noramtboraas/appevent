import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Login from "./page";
import useAuth from "../hooks/useAuth";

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
   * - Ensures that every test starts with a fresh mock implementation.
   */
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({ login: mockLogin });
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
   * Tests if the login page renders correctly.
   * - Arrange: Renders the login page.
   * - Assert: Ensures that the login form is rendered with the correct elements.
   */
  test("Renders login form", () => {
    // Arrange
    render(<Login />);

    // Assert
    expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Enter your password")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  /**
   * Tests that error messages appear when login is attempted with empty email field.
   * - Arrange: Renders the login page.
   * - Act: Clicks the login button without filling in email field.
   * - Assert: Ensures that the "Email is required" error message is displayed.
   */
  test("Shows error messages when email is empty", async () => {
    // Arrange
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Assert
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
  });

  /**
   * Tests that error messages appear when login is attempted with empty password field.
   * - Arrange: Renders the login page.
   * - Act: Clicks the login button without filling in password field.
   * - Assert: Ensures that the "Password is required" error message is displayed.
   */
  test("Shows error messages when password is empty", async () => {
    // Arrange
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@email.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Assert
    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

  /**
   * Tests that the login function is called when the login button is clicked.
   * -Arrange: Mock the login function to return a successful response and render the login page.
   * -Act: Fill in the email and password fields and click the login button.
   * -Assert: Ensure that the login function is called.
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
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Assert
    expect(mockLogin).toHaveBeenCalled();
  });

  /**
   * Tests that the user is redirected to the home page on successful login.
   * - Arrange: Mock the login function to return a successful response and render the login page.
   * - Act: Fill in the email and password fields and click the login button.
   * - Assert: Ensure that the user is redirected to the home page.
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
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Assert
    await screen.findByRole("button", { name: /login/i });
    expect(mockPush).toHaveBeenCalledWith("/events");
  });

  /**
   * Tests that the user is shown an error message on invalid email.
   * Arrange: Mock the login function to return a failed response.
   * Act: Fill in the email and password fields and click the login button.
   * Assert: Ensure that the error message is displayed.
   */
  test("Shows 'Invalid email' message on failed login", async () => {
    // Arrange
    const mockLogin = jest.fn();
    mockLogin.mockResolvedValue({ success: false, message: "Invalid email" });
    (useAuth as jest.Mock).mockReturnValue({ login: mockLogin });
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "invalid.email.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Assert
    expect(await screen.findByText("Invalid email")).toBeInTheDocument();
  });

  /**
   * Tests that the user is shown an error message on not registered user.
   * Arrange: Mock the login function to return a failed response for user not found and render the login page.
   * Act: Fill in the email and password fields and click the login button.
   * Assert: Ensure that the error message is displayed.
   *
   */
  test("Shows 'Invalid email' message on failed login", async () => {
    // Arrange
    const mockLogin = jest.fn();
    mockLogin.mockResolvedValue({ success: false, message: "User not found" });
    (useAuth as jest.Mock).mockReturnValue({ login: mockLogin });
    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Assert
    expect(await screen.findByText("User not found")).toBeInTheDocument();
  });

  /**
   * Tests that the user is shown an error message on wrong password.
   * Arrange: Mock the login function to return a failed response for wrong password and render the login page.
   * Act: Fill in the email and password fields and click the login button.
   * Assert: Ensure that the error message is displayed.
   */
  test("Shows 'Wrong password' message on failed login", async () => {
    // Arrange
    const mockLogin = jest.fn();
    mockLogin.mockResolvedValue({ success: false, message: "Wrong password" });
    (useAuth as jest.Mock).mockReturnValue({ login: mockLogin });

    render(<Login />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // Assert
    expect(await screen.findByText("Wrong password")).toBeInTheDocument();
  });
});
