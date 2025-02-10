import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import '@testing-library/jest-dom';
import Register from "./page";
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

describe("Register Page", () => {
  // Mock function for login, which will be used in tests
  const mockRegister = jest.fn();

  /**
   * Runs before each test:
   * - Mocks the 'useAuth' hook to return the mock login function.
   * - Ensures that every test starts with a fresh mock implementation.
   */
  beforeEach(() => {
    (useAuth as jest.Mock).mockReturnValue({ register: mockRegister });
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
   * - Should display the "Register" heading.
   * - Should display input fields for name, email and password.
   * - Should display the login button.
   */
  test("Renders Register form", () => {
    render(<Register />);
    expect(screen.getByRole("heading", { name: /register/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your full name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
  });

  /**
   * Tests that error messages appear when register is attempted with empty fields.
   * - Should display "Name is required" when the email field is empty.
   * - Should display "Email is required" when the email field is empty.
   * - Should display "Password is required" when the password field is empty.
   */
  test("Shows error messages when fields are empty", async () => {
    render(<Register />);
    fireEvent.click(screen.getByRole("button", { name: /register/i }));
    expect(await screen.findByText("Name is required")).toBeInTheDocument();
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

  /**
   * Tests that the register function is called when valid input is provided.
   * - Fills in the name, email and password fields.
   * - Clicks the login button.
   * - Ensures that the 'login' function is called.
   */
  test("Calls register function on valid input", async () => {
    mockRegister.mockResolvedValue({ success: true });
    render(<Register />);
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
    expect(mockRegister).toHaveBeenCalled();
  });

  /**
   * Tests that the user is redirected to /home upon successful register.
   * - Fills in the name, email and password fields.
   * - Clicks the register button.
   * - Ensures that 'router.push("/home")' is called.
   */
  test("Redirects to home on successful register", async () => {
    mockRegister.mockResolvedValue({ success: true });
    render(<Register />);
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
    await screen.findByRole("button", { name: /register/i }); // Wait for async call
    expect(mockPush).toHaveBeenCalledWith("/home");
  });

  /**
   * Tests that an alert appears when register fails.
   * - Fills in incorrect register credentials.
   * - Clicks the register button.
   * - Ensures that 'alert("Register failed")' is triggered.
   */
  test("Shows alert on failed Register", async () => {
    mockRegister.mockResolvedValue({ success: false });
    window.alert = jest.fn();
    render(<Register />);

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
    await screen.findByRole("button", { name: /register/i });
    expect(window.alert).toHaveBeenCalledWith("Register failed");
  });
});
