"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import EventList from "../components/eventlist";
import Header from "../components/header";
import useEvents from "../hooks/useEvents";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";
import Heading from  "../components/eventListHeader";


/**
 * EventListPage Component - Displays a list of events with navigation capability.
 *
 * - **Handles user interactions:** Clicking on an event navigates to its details page.
 * - **Uses:** 'EventList' component to render the list.
 * - **Uses:** 'Header' component for consistent navigation.
 *
 * @returns {JSX.Element} The event list page component.
 */
const AttendingEvents = () => {
  const { allEvents, registeredEvents, arrangedEvents } = useEvents();
  const { user } = useAuth();


  useEffect(() => {
    console.log("All events:", allEvents);
    console.log("Registered events:", registeredEvents);
    console.log("Arranged events:", arrangedEvents);
  }, [allEvents, registeredEvents]); // this ensures the component rerenders when state changes
  


  const router = useRouter();

  /**
   * Handles event clicks by navigating to the event details page.
   * @param {string} eventId - The ID of the clicked event.
   */
  const handleEventClick = (eventId: string) => {
    router.push(`./events/event/${eventId}`);
  };

  return (
    <div className="min-h-screen pt-16 bg-white">
      <Heading text="Attending events" />
      <Header />
      <EventList events={registeredEvents} onEventClick={handleEventClick} />
    </div>
  );
};

export default AttendingEvents;
