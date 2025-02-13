"use client";
import EventCard from "../components/event";
import * as React from "react";
import Header from "../components/header";

const events = [
  {
    id: "1",
    title: "Jazzmass // Torsdag // Hele huset",
    description: "🎷Jazz tar over Samfundet!🎶" +
      "Jazzmass starter med et fullt Jazz program på Torsdagen!",
    date: new Date("2025-03-15"),
    type: "Party",
    location: "Trondheim",
    owner: "Studentersamfundet",
  },
];


// TODO: make it get the event that is selected in list
// EventPage component renders the main page for displaying event details.
const EventPage: React.FC = () => {
  return (
    <div>
      <Header />
      <div className="container mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Eventdetaljer</h1>
        <EventCard event={events[0]} />
      </div>
    </div>
  );
};

export default EventPage;
