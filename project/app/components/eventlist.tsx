import * as React from "react";
import { MdPerson, MdCalendarToday, MdCategory, MdLocationOn } from "react-icons/md";
import { Event } from "../types/event";
import {
  filterEventsByLocation,
  countEventsByLocation,
  countEventsByType,
} from "../utilities/filterUtilities";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { IoMdGlobe, IoMdLock } from "react-icons/io";
import useAuth from "../hooks/useAuth";
import useEvents from "../hooks/useEvents";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";
import { eventTypeOptions, locationOptions } from "../preDefinedLists/page";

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
  const { acceptInvite, declineInvite } = useEvents();

  const [selectedLocations, setSelectedLocations] = React.useState<Set<string>>(
    new Set()
  );
  const [selectedTypes, setSelectedTypes] = React.useState<Set<string>>(
    new Set()
  );
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [filteredEvents, setFilteredEvents] = React.useState<Event[]>(events);
  const [startDate, setStartDate] = React.useState<string | undefined>();
  const [endDate, setEndDate] = React.useState<string | undefined>();
  const {language} = useLanguage();

  // Initialize counts from the full list
  const [eventCountsLocation, setEventCountsLocation] = React.useState(
    countEventsByLocation(events)
  );
  const [eventCountsType, setEventCountsType] = React.useState(
    countEventsByType(events)
  );

  // Filter events based on search, location, type and date
  React.useEffect(() => {
    // --- Compute display events with all filters ---
    let displayEvents = events;

    // Apply location filter
    displayEvents = filterEventsByLocation(displayEvents, selectedLocations);

    // Apply type filter if any types are selected
    if (selectedTypes.size > 0) {
      displayEvents = displayEvents.filter((event) =>
        selectedTypes.has(event.type)
      );
    }

    // Apply search filter
    if (searchQuery.trim() !== "") {
      displayEvents = displayEvents.filter((event) =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Convert dates
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    // Apply date filtering
    if (start || end) {
      displayEvents = displayEvents.filter((event) => {
        const eventDate = new Date(event.date);
        return (!start || eventDate >= start) && (!end || eventDate <= end);
      });
    }

    // Update filtered events for display
    setFilteredEvents(displayEvents);

    // --- Compute counts for Locations ---
    // Use all filters EXCEPT the location filter.
    let baseForLocation = events;
    // Apply type filter if selected
    if (selectedTypes.size > 0) {
      baseForLocation = baseForLocation.filter((event) =>
        selectedTypes.has(event.type)
      );
    }
    // Apply search filter
    if (searchQuery.trim() !== "") {
      baseForLocation = baseForLocation.filter((event) =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    // Apply date filtering
    if (start || end) {
      baseForLocation = baseForLocation.filter((event) => {
        const eventDate = new Date(event.date);
        return (!start || eventDate >= start) && (!end || eventDate <= end);
      });
    }
    setEventCountsLocation(countEventsByLocation(baseForLocation));

    // Compute counts for Types
    // Use all filters EXCEPT the type filter
    let baseForType = events;
    // Apply location filter if selected
    if (selectedLocations.size > 0) {
      baseForType = filterEventsByLocation(baseForType, selectedLocations);
    }
    // Apply search filter
    if (searchQuery.trim() !== "") {
      baseForType = baseForType.filter((event) =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    // Apply date filtering
    if (start || end) {
      baseForType = baseForType.filter((event) => {
        const eventDate = new Date(event.date);
        return (!start || eventDate >= start) && (!end || eventDate <= end);
      });
    }
    setEventCountsType(countEventsByType(baseForType));
  }, [events, selectedLocations, selectedTypes, searchQuery, startDate, endDate]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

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

  const handleTypeFilter = (type: string) => {
    setSelectedTypes((prevTypes) => {
      const updatedTypes = new Set(prevTypes);
      if (updatedTypes.has(type)) {
        updatedTypes.delete(type);
      } else {
        updatedTypes.add(type);
      }
      return new Set(updatedTypes);
    });
  };

  const handleAcceptEvent = async (eventId: string) => {
    const response = await acceptInvite(eventId);
    if (response && !response.success) {
      alert(response.message);
      setFilteredEvents((prevEvents) =>
        prevEvents.map((event) =>
          event.id === eventId
            ? {
                ...event,
                participants: event.participants?.filter(
                  (uid) => uid !== user?.uid
                ),
              }
            : event
        )
      );
    }
  };

  const handleDeclineEvent = async (eventId: string) => {
    const response = await declineInvite(eventId);
    if (response && !response.success) {
      alert(response.message);
      setFilteredEvents((prevEvents) =>
        prevEvents.map((event) =>
          event.id === eventId
            ? {
                ...event,
                declinedUsers: event.declinedUsers?.filter(
                  (uid) => uid !== user?.uid
                ),
              }
            : event
        )
      );
    }
  };

  return (
    <div className="flex justify-center gap-6">
      {/* Sidebar with search, location filter, type filter, and date pickers */}
      <div className="w-1/6 p-6 bg-white shadow-2xl rounded-xl">
        <h3 className="text-xl font-semibold text-blue-600 mb-4">{translations[language].search}</h3>
        <input
          type="text"
          placeholder={translations[language].searchevent}
          value={searchQuery}
          onChange={handleSearch}
          className="w-full p-2 border rounded-lg text-gray-700 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <h3 className="text-xl font-semibold text-blue-600 mb-4">{translations[language].location}</h3>
        <div className="space-y-2">
          {locationOptions.map((location, index) => (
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
              {location === "Other" ? translations[language].other : location} ({eventCountsLocation[location] || 0})

            </label>
          ))}
        </div>

        {/* Type filtering */}
        <h3 className="text-xl font-semibold text-blue-600 mb-4 pt-4">{translations[language].type}</h3>
        <div className="space-y-2">
          {eventTypeOptions.map((type, index) => (
            <label
            key={index}
             className="flex items-center text-gray-700 text-lg"
             >
              <input
                type="checkbox"
                className="mr-2 accent-blue-500 transform scale-125"
                checked={selectedTypes.has(type)}
                onChange={() => handleTypeFilter(type)}
              />
              {translations[language].typeList.find((i) => i.id === type)?.label || "Not found"} ({eventCountsType[type] || 0})
            </label>
          ))}
        </div>

        {/* Date Filtering */}
        <h3 className="text-xl font-semibold text-blue-600 mt-4 mb-2">
          {translations[language].daterange}
          </h3>
        <input
          type="date"
          value={startDate || ""}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 mb-2"
        />
        <input
          type="date"
          value={endDate || ""}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2"
        />





      </div>

      {/* Main event list (on the right) */}
      <ul className="w-1/2 space-y-6">
        {filteredEvents.map((event) => {
          const isParticipant = event.participants?.some((ref) =>
            typeof ref === "string"
           ? ref === user?.uid
            : (ref as { id: string }).id === user?.uid
          );
          const hasDeclined = event.declinedUsers?.some((ref) =>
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
                  <IoMdLock
                   className="text-gray-500"
                    title="Exclusive"
                     data-testid="exclusive-icon"
                      />
                ) : (
                  <IoMdGlobe
                   className="text-gray-500"
                    title="Public"
                     data-testid="public-icon"
                    />
                )}
              </div>

              {/* Event Details (Left Side) */}
              <div>
                <h2 className="text-2xl font-semibold text-blue-600">
                  {event.title}
                  </h2>
                <p className="text-gray-600 text-xl flex items-center mt-2">
                  <MdPerson className="mr-2 text-gray-600 text-lg" />
                  {event.ownerName}
                </p>
                <p className="text-gray-600 text-xl flex items-center mt-1">
                  <MdCategory className="mr-2 text-gray-600 text-lg" />
                  {translations[language].typeList.find((i) => i.id === event.type)?.label || "Not found"}
                </p>
                <p className="text-gray-600 text-xl flex items-center mt-1">
                  <MdLocationOn className="mr-2 text-gray-600 text-lg" />
                   {event.location}
                </p>
                <p className="text-gray-600 text-xl flex items-center mt-1">
                  <MdCalendarToday className="mr-2 text-gray-600 text-lg" />
                   {event.date} {event.time}
                </p>
              </div>

              {/* Join/Decline Icons (Bottom Right) */}
              {showInvite && (
                <div className="absolute bottom-3 right-3 flex items-center gap-4">
                  <button
                    className={`text-5xl cursor-pointer transition-all transform ${
                      isParticipant
                        ? "text-green-500"
                        : hasDeclined
                        ? "text-gray-400"
                        : "text-gray-400 hover:opacity-50"
                    }`}
                    title="Join"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAcceptEvent(event.id);
                    }}
                  >
                    <FaCheckCircle data-testid="join-icon" />
                  </button>
                  <button
                    className={`text-5xl cursor-pointer transition-all transform ${
                      hasDeclined
                        ? "text-red-500"
                        : isParticipant
                        ? "text-gray-400"
                        : "text-gray-400 hover:opacity-50"
                    }`}
                    title="Decline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeclineEvent(event.id);
                    }}
                  >
                    <FaTimesCircle data-testid="decline-icon" />
                  </button>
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

