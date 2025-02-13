"use client";
import * as React from "react";

type EventListProps = {
  events: { id: string; title: string; date: string; owner: string }[];
  onEventClick: (eventId: string) => void;
};

const EventList: React.FC<EventListProps> = ({ events, onEventClick }) => {
  return (
    <div className="w-1/2 mx-auto space-y-6">
      {events.map((event) => (
        <div 
          key={event.id} 
          onClick={() => onEventClick(event.id)} 
          className="pl-4 py-3 bg-white shadow-md rounded-lg border border-gray-300 cursor-pointer hover:bg-gray-100 transition duration-200"
        >
          <h2 className="text-xl font-semibold">{event.title}</h2>
          <p className="text-gray-600 text-sm">👤 {event.owner}</p>
          <p className="text-gray-600 text-sm mt-1">📅 {event.date}</p>
        </div>
      ))}
    </div>
  );
};

export default EventList;
