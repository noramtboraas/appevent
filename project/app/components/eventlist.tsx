"use client";
import * as React from "react";
import { MdPerson, MdCalendarToday, MdCategory } from "react-icons/md";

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

const EventList: React.FC<EventListProps> = ({ events, onEventClick }) => {
  return (
    <div className="max-w-3xl mx-auto px-4">
      <ul className="space-y-4">
        {events.map((event) => (
          <li
            key={event.id}
            onClick={() => onEventClick(event.id)}
            className="p-5 bg-white shadow-md rounded-xl border border-gray-200 cursor-pointer 
                       hover:bg-gray-100 transition-all duration-200 transform hover:scale-105"
          >
            {/* Event Title */}
            <h2 className="text-2xl font-semibold text-gray-600">
              {event.title}
            </h2>

            {/* Event Owner */}
            <p className="text-teal-700 text-base flex items-center mt-2 font-bold">
              <MdPerson className="mr-2 text-teal-500 text-lg" />{" "}
              {event.ownerName}
            </p>

            {/* Event Type */}
            <p className="text-purple-700 text-base flex items-center mt-1 font-bold">
              <MdCategory className="mr-2 text-purple-500 text-lg" />{" "}
              {event.type}
            </p>

            {/* Event Date & Time */}
            <p className="text-amber-600 text-base flex items-center mt-1 font-bold">
              <MdCalendarToday className="mr-2 text-amber-500 text-lg" />{" "}
              {event.date} at {event.time}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EventList;
