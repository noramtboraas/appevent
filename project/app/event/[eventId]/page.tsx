"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation"; // Bruk useParams for dynamiske ruter
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../config/firebase"; // Sørg for at stien er riktig
import Header from "../../components/header";
import EventCard from "../../components/event";

interface Event {
  id: string;
  title: string;
  type: string;
  description: string;
  date: string;
  time: string;
  location: string;
  owner: string;
  ownerName: string;
  ownerEmail: string;
}

const EventPage: React.FC = () => {
  const { eventId } = useParams(); // Hent eventId fra den dynamiske URL-en
  const [event, setEvent] = useState<Event | null>(null);

  useEffect(() => {
    if (!eventId) return;

    const fetchEvent = async () => {
      const eventRef = doc(db, "events", eventId as string);
      const eventSnap = await getDoc(eventRef);

      if (eventSnap.exists()) {
        const eventData = eventSnap.data();
        setEvent({
          id: eventSnap.id,
          title: eventData.title,
          type: eventData.type,
          description: eventData.description,
          location: eventData.location,
          owner: eventData.owner,
          date: eventData.date.toDate().toISOString().split("T")[0], // Formater datoen
          time: eventData.date.toDate().toISOString().split("T")[1].slice(0, 5),
          ownerName: "Unknown",
          ownerEmail: "Unknown",
        });

        // Hent eierens informasjon
        if (eventData.owner) {
          const ownerRef = doc(db, "users", eventData.owner);
          const ownerSnap = await getDoc(ownerRef);
          if (ownerSnap.exists()) {
            setEvent((prevEvent) => ({
              ...prevEvent!,
              ownerName: ownerSnap.data().name,
              ownerEmail: ownerSnap.data().email,
            }));
          }
        }
      }
    };

    fetchEvent();
  }, [eventId]);

  if (!event) {
    return <div className="text-center text-gray-500">Laster event...</div>;
  }

  return (
    <div>
      <Header />
      <div className="container mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">{event.title}</h1>
        <EventCard event={event} />
      </div>
    </div>
  );
};

export default EventPage;
