"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import EventList from "../components/eventlist";
import Header from "../components/header";
import Heading from "../components/eventlistHeader";
import useEvents from "../hooks/useEvents";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";
import { FaSpinner } from "react-icons/fa";

/**
 * EventListPage Component - Displays a list of events with navigation capability.
 *
 * - **Handles user interactions:** Clicking on an event navigates to its details page.
 * - **Uses:** 'EventList' component to render the list.
 * - **Uses:** 'Header' component for consistent navigation.
 *
 * @returns {JSX.Element} The event list page component.
 */
const CreatedEvents = () => {
  const { arrangedEvents, eventLoading } = useEvents();
  const { user, userLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  /**
   * Handles event clicks by navigating to the event details page.
   * @param {string} eventId - The ID of the clicked event.
   */
  const handleEventClick = (eventId: string) => {
    router.push(`./event/${eventId}`);
  };

  return (
    <div className="min-h-screen pt-16 bg-gray-100">
      <Header />
      {eventLoading ? (
        <div className="flex justify-center items-center h-screen absolute inset-0 z-10">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      ) : (
        <div>
          <Heading text="My created events" />
          <EventList events={arrangedEvents} onEventClick={handleEventClick} showInvite={true} />
        </div>
      )}
    </div>
  );
};

export default CreatedEvents;
