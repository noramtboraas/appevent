import React from "react";
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom";
import Register from "./page";
import useAuth from "../hooks/useAuth";

// Mock the 'useLanguage' hook to avoid needing the LanguageProvider
jest.mock("../context/LanguageContext", () => ({
  useLanguage: jest.fn().mockReturnValue({
    language: "english", 
    toggleLanguage: jest.fn(), 
  }),
}));

// Mock 'lucide-react' to avoid import errors
jest.mock("lucide-react", () => ({
  EyeIcon: () => null,
  EyeOffIcon: () => null,
  AlertTriangle: () => null,
}));

// Mock next/navigation's useRouter correctly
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

describe("Register Page", () => {
  const mockRegister = jest.fn();

  /**
   * Runs before each test:
   * - Mocks the 'useAuth' hook to return the mock login function.
   */
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({ register: mockRegister });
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
   * Tests if the register page renders correctly.
   * - Arrange: Renders the register page.
   * - Assert: Ensures that the register form is rendered with the correct elements.
   */
  test("Renders Register form", () => {
    // Arrange
    render(<Register />);

    // Assert
    expect(
      screen.getByRole("heading", { name: /register/i })
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Enter your full name")
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Enter your password")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /register/i })
    ).toBeInTheDocument();
  });

  /**
   * Tests that error messages appear when register is attempted with empty name field.
   * - Arrange: Renders the register page.
   * - Act: Clicks the register button without filling in the name field.
   * - Assert: Ensures that the error message "Name is required" appears.
   */
  test("Shows error message when name field is empty", async () => {
    // Arrange
    render(<Register />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" },
    });

    // Assert
    fireEvent.click(screen.getByRole("button", { name: /register/i }));
    expect(await screen.findByText("Name is required")).toBeInTheDocument();
  });

  /**
   * Tests that error messages appear when register is attempted with empty email field.
   * - Arrange: Renders the register page.
   * - Act: Clicks the register button without filling in the email field.
   * - Assert: Ensures that the error message "Email is required" appears.
   */
  test("Shows error message when email field is empty", async () => {
    // Arrange
    render(<Register />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "test name" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });

    // Assert
    fireEvent.click(screen.getByRole("button", { name: /register/i }));
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
  });

  /**
   * Tests that error messages appear when register is attempted with empty password field.
   * - Arrange: Renders the register page.
   * - Act: Clicks the register button without filling in the password field.
   * - Assert: Ensures that the error message "Password is required" appears.
   */
  test("Shows error message when password field is empty", async () => {
    // Arrange
    render(<Register />);

    // Act
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    // Assert
    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

  /**
   * Tests that the register function is called when valid input is provided.
   * - Arrange: Mock the register function to return a successful response and render the register page.
   * - Act: Fill in the name, email and password fields and click the register button.
   * - Assert: Ensure that the register function is called.
   */
  test("Calls register function on valid input", async () => {
    // Arrange
    mockRegister.mockResolvedValue({ success: true });
    render(<Register />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "full name" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    // Assert
    expect(mockRegister).toHaveBeenCalled();
  });

  /**
   * Tests that the page redirects to events on successful register.
   * - Arrange: Mock the register function to return a successful response and render the register page.
   * - Act: Fill in the name, email and password fields and click the register button.
   * - Assert: Ensure that the page redirects to events.
   */
  test("Redirects to events on successful register", async () => {
    // Arrange
    mockRegister.mockResolvedValue({ success: true });
    render(<Register />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "full name" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    // Assert
    await screen.findByRole("button", { name: /register/i });
    expect(mockPush).toHaveBeenCalledWith("/events");
  });

  /**
   * Tests that user is shown an error message on invalid email.
   * - Arrange: Mock the register function to return a failed response and render the register page.
   * - Act: Fill in the name, email and password fields with invalid email and click the register button.
   * - Assert: Ensure that the user is shown an error message.
   *
   */
  test("Shows 'Invalid email' message on failed register", async () => {
    // Arrange
    mockRegister.mockResolvedValue({
      success: false,
      message: "Invalid email",
    });
    (useAuth as jest.Mock).mockReturnValue({ register: mockRegister });
  
    render(<Register />);
  
    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "full name" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test" }, 
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));
  
    // Assert
    expect(await screen.findByText("Invalid email")).toBeInTheDocument();
  });
  

  /**
   * Tests that user is shown an error message on invalid password.
   * - Arrange: Mock the register function to return a failed response and render the register page.
   * - Act: Fill in the name, email and password fields with invalid password and click the register button.
   * - Assert: Ensure that the user is shown an error message.
   */
  test("Shows 'Weak password' message on failed register", async () => {
    // Arrange
    mockRegister.mockResolvedValue({
      success: false,
      message: "Weak password",
    });
    (useAuth as jest.Mock).mockReturnValue({ register: mockRegister });
  
    render(<Register />);
  
    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "full name" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "weak" }, 
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    // Assert
    expect(await screen.findByText("Weak password")).toBeInTheDocument();
  });
  

  /**
   * Tests that user is shown an error message on existing user.
   * - Arrange: Mock the register function to return a failed response and render the register page.
   * - Act: Fill in the name, email and password fields with existing user and click the register button.
   * - Assert: Ensure that the user is shown an error message.
   */
  test("Shows 'Email already registered' on failed register", async () => {
    // NOT WORKING
    // Arrange
    mockRegister.mockResolvedValue({
      success: false,
      message: "Email already registered",
    });
    (useAuth as jest.Mock).mockReturnValue({ register: mockRegister });

    render(<Register />);

    // Act
    fireEvent.change(screen.getByPlaceholderText("Enter your full name"), {
      target: { value: "full name" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "existing@gmail.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));

    // Assert
    expect(
      await screen.findByText("Email already registered")
    ).toBeInTheDocument();
  });
});
