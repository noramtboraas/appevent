import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Profile from "./page";
import useAuth from "../hooks/useAuth";
import { useRouter } from "next/navigation";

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

describe("Profile Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // tests profile renderering: checks if all necessary objects are present
  test("Renders Profile page correctly", () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { email: "ferdinand@example.com" } });
    render(<Profile />);

    expect(screen.getByRole("heading", { name: /welcome,/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /ferdinand fremming/i })).toBeInTheDocument();
    expect(screen.getByText("ferdinand@example.com")).toBeInTheDocument();
  });

  // test button click: not completed
  test("Handles button clicks", () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { email: "ferdinand@example.com" } });
    render(<Profile />);

    const activitiesButton = screen.getByRole("button", { name: /my activities/i });
    const logoutButton = screen.getByRole("button", { name: /log out/i });

    fireEvent.click(activitiesButton);
    fireEvent.click(logoutButton);

    // Ensure buttons are clickable (replace with actual logic checks when implemented) 
    // TODO
    expect(activitiesButton).toBeInTheDocument();
    expect(logoutButton).toBeInTheDocument();
  });
});
