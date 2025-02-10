import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import '@testing-library/jest-dom';
import Login from "./page";
import useAuth from "../hooks/useAuth";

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

describe("Login Page", () => {
  // Mock function for login, which will be used in tests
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
   * - Should display the "Login" heading.
   * - Should display input fields for email and password.
   * - Should display the login button.
   */
  test("Renders login form", () => {
    render(<Login />);
    expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  /**
   * Tests that error messages appear when login is attempted with empty fields.
   * - Should display "Email is required" when the email field is empty.
   * - Should display "Password is required" when the password field is empty.
   */
  test("Shows error messages when fields are empty", async () => {
    render(<Login />);
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

  /**
   * Tests that the login function is called when valid input is provided.
   * - Fills in the email and password fields.
   * - Clicks the login button.
   * - Ensures that the 'login' function is called.
   */
  test("Calls login function on valid input", async () => {
    mockLogin.mockResolvedValue({ success: true });
    render(<Login />);
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    expect(mockLogin).toHaveBeenCalled();
  });

  /**
   * Tests that the user is redirected to /home upon successful login.
   * - Fills in the email and password fields.
   * - Clicks the login button.
   * - Ensures that 'router.push("/home")' is called.
   */
  test("Redirects to home on successful login", async () => {
    mockLogin.mockResolvedValue({ success: true });
    render(<Login />);
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    await screen.findByRole("button", { name: /login/i }); // Wait for async call
    expect(mockPush).toHaveBeenCalledWith("/home");
  });

  /**
   * Tests that an alert appears when login fails.
   * - Fills in incorrect login credentials.
   * - Clicks the login button.
   * - Ensures that 'alert("Login failed")' is triggered.
   */
  test("Shows alert on failed login", async () => {
    mockLogin.mockResolvedValue({ success: false });
    window.alert = jest.fn();
    render(<Login />);
    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    await screen.findByRole("button", { name: /login/i });
    expect(window.alert).toHaveBeenCalledWith("Login failed");
  });
});
