"use client";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import useEvents from "../../hooks/useEvents";
import Header from "../../components/header";
import EventCard from "../../components/eventCard";
import useAuth from "../../hooks/useAuth";
import { useRouter } from "next/navigation";

/**
 * EventPage component fetches event data and renders the EventCard component.
 * @returns {JSX.Element} The rendered EventPage component.
 */
const EventPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { fetchEvent, event } = useEvents();
  const { user, userLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    fetchEvent(eventId);
  }, [eventId]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center" >
      <div className="w-full max-w-lg">
        <Header />
        {event && <EventCard event={event} />}
      </div>
    </div>
  );
};

export default EventPage;
