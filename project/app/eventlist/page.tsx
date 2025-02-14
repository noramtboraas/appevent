"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import EventList from "../components/eventlist";
import Header from "../components/header";

// Dummy event data for testing the event list component.
const dummyEvents = [
  {
    id: "1",
    title: "Hiking Adventure",
    description: "Join us for an exciting hiking trip!",
    date: "2025-03-15",
    location: "Bymarka",
    owner: "Per Hansen",
  },
  {
    id: "2",
    title: "Camping Under the Stars",
    description: "Experience an unforgettable camping night.",
    date: "2025-04-20",
    location: "Estenstadmarka",
    owner: "Pål Olsen",
  },
  {
    id: "3",
    title: "Kayaking Adventure",
    description: "Explore the river.",
    date: "2025-05-10",
    location: "Nidelva",
    owner: "Kari Pedersen",
  },
];

/**
 * EventListPage Component - Displays a list of events with navigation capability.
 *
 * - **Handles user interactions:** Clicking on an event navigates to its details page.
 * - **Uses:** 'EventList' component to render the list.
 * - **Uses:** 'Header' component for consistent navigation.
 *
 * @returns {JSX.Element} The event list page component.
 */
const EventListPage = () => {
  const router = useRouter();

  /**
   * Handles event clicks by navigating to the event details page.
   * @param {string} eventId - The ID of the clicked event.
   */
  const handleEventClick = (eventId: string) => {
    router.push(`/eventmain/${eventId}`);
  };

  return (
    <div className="pt-16 bg-white">
      <Header />
      <EventList events={dummyEvents} onEventClick={handleEventClick} />
    </div>
  );
};

export default EventListPage;
