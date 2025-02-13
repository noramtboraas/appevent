"use client";
import * as React from "react";

/**
 * Props for the EventList component.
 * @typedef {Object} EventListProps
 * @property {Array<{ id: string; title: string; date: string; owner: string }>} events - List of event objects to display.
 * @property {(eventId: string) => void} onEventClick - Function to handle event clicks.
 */
type EventListProps = {
  events: { id: string; title: string; date: string; owner: string }[];
  onEventClick: (eventId: string) => void;
};

/**
 * EventList Component - Displays a list of events with clickable items.
 *
 * @param {EventListProps} props - The props object.
 * @returns {JSX.Element} The rendered list of events.
 */
const EventList: React.FC<EventListProps> = ({ events, onEventClick }) => {
  return (
    <ul className="w-1/2 mx-auto space-y-6">
      {events.map((event) => (
        <li 
          key={event.id} 
          onClick={() => onEventClick(event.id)} 
          className="pl-4 py-3 bg-white shadow-md rounded-lg border border-gray-300 cursor-pointer hover:bg-gray-100 transition duration-200"
        >
          {/* Event Title */}
          <h2 className="text-xl font-semibold">{event.title}</h2>
          
          {/* Event Owner */}
          <p className="text-gray-600 text-sm">👤 {event.owner}</p>
          
          {/* Event Date */}
          <p className="text-gray-600 text-sm mt-1">📅 {event.date}</p>
        </li>
      ))}
    </ul>
  );
};

export default EventList;
