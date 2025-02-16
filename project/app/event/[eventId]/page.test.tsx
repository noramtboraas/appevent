import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import EventPage from "./page";
import React from "react";

jest.mock("../../components/event", () => ({ event }: { event: { title: string } }) => (
    <div data-testid="event-card">{event.title}</div>
  ));
  
jest.mock("../../components/header", () => () => <div data-testid="header">Mock Header</div>);

describe("EventPage", () => {
  test("renders Header component", () => {
    render(<EventPage />);
    expect(screen.getByTestId("header")).toBeInTheDocument();
  });

  test("renders event details header", () => {
    render(<EventPage />);
    expect(screen.getByText(/Eventdetaljer/i)).toBeInTheDocument();
  });

  test("renders EventCard component", () => {
    render(<EventPage />);
    expect(screen.getByTestId("event-card")).toBeInTheDocument();
  });

  test("displays correct event title", () => {
    render(<EventPage />);
    expect(screen.getByTestId("event-card")).toHaveTextContent(/Jazz/i);
  });
});
