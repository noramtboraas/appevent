"use client";
import * as React from "react";
import { MdPerson, MdCalendarToday, MdCategory } from "react-icons/md";
import { Event } from "../types/event";
import {
  filterEventsByLocation,
  countEventsByLocation,
  locations,
} from "../utilities/filterUtilities";
import { FaCheckCircle, FaTimesCircle, FaLock, FaGlobe } from "react-icons/fa";
import { IoMdGlobe, IoMdLock } from "react-icons/io";
import useAuth from "../hooks/useAuth";

type EventListProps = {
  events: Event[];
  onEventClick: (eventId: string) => void;
  showInvite: boolean;
};

const EventList: React.FC<EventListProps> = ({
  events,
  onEventClick,
  showInvite = false,
}) => {
  const { user } = useAuth();

  const [selectedLocations, setSelectedLocations] = React.useState<Set<string>>(
    new Set()
  );
  const [filteredEvents, setFilteredEvents] = React.useState<Event[]>(events);

  const eventCounts = countEventsByLocation(events);

  // Filter events by location
  React.useEffect(() => {
    setFilteredEvents(filterEventsByLocation(events, selectedLocations));
  }, [events, selectedLocations]);

  const handleLocationFilter = (location: string) => {
    setSelectedLocations((prevLocations) => {
      const updatedLocations = new Set(prevLocations);
      if (updatedLocations.has(location)) {
        updatedLocations.delete(location);
      } else {
        updatedLocations.add(location);
      }
      return new Set(updatedLocations);
    });
  };

  return (
    <div className="flex justify-center gap-6">
      {/* Sidebar with location filters (on the left) */}
      <div className="w-1/6 p-6 bg-white shadow-2xl rounded-xl">
        <h3 className="text-xl font-semibold text-blue-600 mb-4">Location</h3>
        <div className="space-y-2">
          {locations.map((location, index) => (
            <label
              key={index}
              className="flex items-center text-gray-700 text-lg"
            >
              <input
                type="checkbox"
                className="mr-2 accent-blue-500 transform scale-125"
                checked={selectedLocations.has(location)}
                onChange={() => handleLocationFilter(location)}
              />
              {location} ({eventCounts[location] || 0})
            </label>
          ))}
        </div>
      </div>

      {/* Main event list (on the right) */}
      <ul className="w-1/2 space-y-6">
        {filteredEvents.map((event) => {
          // UPDATE WHEN ADDING DECLINE INVITE FUNCTIONALITY
          const isInvited = event.invitedUsers?.some((ref) =>
            typeof ref === "string"
              ? ref === user?.uid
              : (ref as { id: string }).id === user?.uid
          );

          const isParticipant = event.participants?.some((ref) =>
            typeof ref === "string"
              ? ref === user?.uid
              : (ref as { id: string }).id === user?.uid
          );

          return (
            <li
              key={event.id}
              onClick={() => onEventClick(event.id)}
              className="relative p-5 bg-white shadow-2xl rounded-xl cursor-pointer hover:bg-gray-50 transition-colors flex justify-between items-center"
            >
              {/* Exclusive/Public Icon (Top Right) */}
              <div className="absolute top-3 right-3 text-2xl text-white p-2 rounded-lg flex items-center justify-center">
                {event.isExclusive ? (
                  <IoMdLock className="text-gray-500" title="Exclusive" />
                ) : (
                  <IoMdGlobe className="text-gray-500" title="Public" />
                )}
              </div>

              {/* Event Details (Left Side) */}
              <div>
                <h2 className="text-2xl font-semibold text-blue-600">
                  {event.title}
                </h2>
                <p className="text-gray-600 text-xl flex items-center mt-2">
                  <MdPerson className="mr-2 text-gray-600 text-lg" />{" "}
                  {event.ownerName}
                </p>
                <p className="text-gray-600 text-xl flex items-center mt-1">
                  <MdCategory className="mr-2 text-gray-600 text-lg" />{" "}
                  {event.type}
                </p>
                <p className="text-gray-600 text-xl flex items-center mt-1">
                  <MdCalendarToday className="mr-2 text-gray-600 text-lg" />{" "}
                  {event.date} {event.time}
                </p>
              </div>

              {/* Join/Decline Icons (Bottom Right) */}
              {/* UPDATE WHEN ADDING DECLINE/INVITE FUNCTIONALITY */}
              {showInvite && (
                <div className="absolute bottom-3 right-3 flex items-center gap-4">
                  <FaCheckCircle
                    className={`text-5xl cursor-pointer transition-all transform ${
                      isInvited && !isParticipant
                        ? "text-green-500 hover:opacity-50"
                        : "text-gray-400 hover:opacity-50"
                    }`}
                    title="Join"
                  />
                  <FaTimesCircle
                    className={`text-5xl cursor-pointer transition-all transform ${
                      isParticipant
                        ? "text-red-500 hover:opacity-50"
                        : "text-gray-400 hover:opacity-50"
                    }`}
                    title="Decline"
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default EventList;
