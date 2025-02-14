"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import EventList from "../components/eventList";
import Header from "../components/header";
import useEvents from "../hooks/useEvents";

/**
 * EventListPage Component - Displays a list of events with navigation capability.
 *
 * - **Handles user interactions:** Clicking on an event navigates to its details page.
 * - **Uses:** 'EventList' component to render the list.
 * - **Uses:** 'Header' component for consistent navigation.
 *
 * @returns {JSX.Element} The event list page component.
 */
const Events = () => {
  const { allEvents } = useEvents();

  const router = useRouter();

  /**
   * Handles event clicks by navigating to the event details page.
   * @param {string} eventId - The ID of the clicked event.
   */
  const handleEventClick = (eventId: string) => {
    router.push(`/event/${eventId}`);
  };

  return (
    <div className="min-h-screen pt-16 bg-white">
      <h1 className="text-3xl font-semibold text-center text-gray-800">Events</h1>
      <Header />
      <EventList events={allEvents} onEventClick={handleEventClick} />
    </div>
  );
};

export default Events;
