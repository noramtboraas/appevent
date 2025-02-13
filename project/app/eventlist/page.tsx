"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import EventList from "../components/eventlist";
import Header from "../components/header";

const dummyEvents = [
  {
    id: "1",
    title: "Hiking Adventure",
    description: "Join us for an exciting hiking trip!",
    date: "2025-03-15",
    location: "Norwegian Mountains",
    owner: "John Doe",
  },
  {
    id: "2",
    title: "Camping Under the Stars",
    description: "Experience an unforgettable camping night.",
    date: "2025-04-20",
    location: "Greenwood Forest",
    owner: "Jane Smith",
  },
  {
    id: "3",
    title: "Kayaking Adventure",
    description: "Explore the river with fellow adventurers.",
    date: "2025-05-10",
    location: "River Rapids",
    owner: "Alice Johnson",
  },
];

const EventListPage = () => {
  const router = useRouter();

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
