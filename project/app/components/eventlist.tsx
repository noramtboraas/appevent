"use client";
import * as React from "react";
import { MdPerson, MdCalendarToday, MdCategory } from "react-icons/md";

/**
 * Props for the EventList component.
 * @typedef {Object} EventListProps
 * @property {Array<{ id: string; title: string; date: string; owner: string }>} events - List of event objects to display.
 * @property {(eventId: string) => void} onEventClick - Function to handle event clicks.
 */
type EventListProps = {
  events: {
    id: string;
    title: string;
    date: string;
    time: string;
    owner: string;
    ownerName: string;
    ownerEmail: string;
    type: string;
  }[];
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
          className="p-5 bg-white shadow-2xl rounded-xl cursor-pointer hover:bg-gray-50 transition duration-200 transform hover:scale-105"
        >
          {/* Event Title */}
          <h2 className="text-2xl font-semibold text-blue-600">
            {event.title}
          </h2>

          {/* Event Owner */}
          <p className="text-gray-600 text-xl flex items-center mt-2">
            <MdPerson className="mr-2 text-gray-600 text-lg" />{" "}
            {event.ownerName}
          </p>

          {/* Event Type */}
          <p className="text-gray-600 text-xl flex items-center mt-1">
            <MdCategory className="mr-2 text-gray-600 text-lg" /> {event.type}
          </p>

          {/* Event Date & Time */}
          <p className="text-gray-600 text-xl flex items-center mt-1">
            <MdCalendarToday className="mr-2 text-gray-600 text-lg" />{" "}
            {event.date} {event.time}
          </p>
        </li>
      ))}
    </ul>
  );
};

export default EventList;
