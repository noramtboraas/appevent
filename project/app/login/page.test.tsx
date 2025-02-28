import React from "react";
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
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
  let mockLogin: jest.Mock<any, any, any>;

  /**
   * Runs before each test:
   * - Mocks the 'useAuth' hook to return the mock login function.
   */
  beforeEach(() => {
    mockLogin = jest.fn(); // Move mock initialization here
    (useAuth as jest.Mock).mockReturnValue({ login: mockLogin });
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

    expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  test("Shows error messages when email is empty", async () => {
    render(<Login />);

    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(await screen.findByText("Email is required")).toBeInTheDocument();
  });

  test("Shows error messages when password is empty", async () => {
    render(<Login />);

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@email.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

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

    await screen.findByRole("button", { name: /login/i });
    expect(mockPush).toHaveBeenCalledWith("/events");
  });

  test("Shows 'Invalid email' message on failed login", async () => {
    mockLogin.mockResolvedValue({ success: false, message: "Invalid email" });
    render(<Login />);

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "invalid.email.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(await screen.findByText("Invalid email")).toBeInTheDocument();
  });

  test("Shows 'User not found' message on failed login", async () => {
    mockLogin.mockResolvedValue({ success: false, message: "User not found" });
    render(<Login />);

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(await screen.findByText("User not found")).toBeInTheDocument();
  });

  test("Shows 'Wrong password' message on failed login", async () => {
    mockLogin.mockResolvedValue({ success: false, message: "Wrong password" });
    render(<Login />);

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "test@gmail.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "password1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(await screen.findByText("Wrong password")).toBeInTheDocument();
  });
});

