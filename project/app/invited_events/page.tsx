"use client";
import React from "react";
import { useRouter } from "next/navigation";
import Header from "../components/header";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";
import Heading from "../components/eventlistHeader";
import { FaSpinner } from "react-icons/fa";
import EventList from "../components/eventlist";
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
const InvitedEvents = () => {
  const { user, userLoading } = useAuth();
  const { allEvents, eventLoading } = useEvents();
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
    router.push(`/event/${eventId}`);
  };

  // MOVE TO API HOOK
  const invitedEvents = allEvents.filter(
    (event) =>
      event.invitedUsers &&
      event.invitedUsers.some((ref) =>
        typeof ref === "string"
          ? ref === user?.uid
          : (ref as { id: string }).id === user?.uid
      )
  );

  console.log(invitedEvents);

  return (
    <div className="min-h-screen pt-16 bg-gray-100">
      <Header />
      {eventLoading ? (
        <div className="flex justify-center items-center h-screen absolute inset-0 z-10">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      ) : (
        <div>
          <Heading text="All events" />
          <EventList events={invitedEvents} showInvite={true} onEventClick={handleEventClick} />
        </div>
      )}
    </div>
  );
};

export default InvitedEvents;
