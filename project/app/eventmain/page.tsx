"use client";

import EventCard from "../components/event";
import * as React from "react";

const events = [
  {
    id: "1",
    title: "Event 1",
    description: "Description for event 1",
    date: "2021-01-01",
    location: "Trondheim",
    owner: "John Doe",
  },
];

const EventPage: React.FC = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Eventdetaljer</h1>
      <EventCard
        event={events[0]}
        onRegister={(id) => alert(`Registrert for event ${id}`)}
      />
    </div>
  );
};

export default EventPage;
