"use client";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import useEvents from "../../hooks/useEvents";
import Header from "../../components/navbar";
import EventCard from "../../components/eventCard";
import useAuth from "../../hooks/useAuth";
import { useRouter } from "next/navigation";
import React from "react";
import { Event } from "../../types/event";

/**
 * EventPage component fetches event data and renders the EventCard component.
 * @returns {JSX.Element} The rendered EventPage component.
 */
const EventPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { fetchEvent } = useEvents();
  const [event, setEvent] = React.useState<Event | null>(null);
  const { user, userLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchAndSetEvent = async () => {
      if (!eventId) return;

      const result = await fetchEvent(eventId);
      if (result.success) {
        if (result.event) {
          setEvent(result.event as unknown as Event);
        }
      }
    };

    fetchAndSetEvent();
  }, [eventId]);

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    fetchEvent(eventId);
  }, [eventId]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center">
      <div className="w-full max-w-lg">
        <Header />
        {event && <EventCard event={event} />}
      </div>
    </div>
  );
};

export default EventPage;
