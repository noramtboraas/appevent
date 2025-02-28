"use client";
import * as React from "react";
import {
  MdPerson,
  MdCalendarToday,
  MdAccessTime,
  MdLocationPin,
  MdCategory,
  MdMail,
} from "react-icons/md";
import useAuth from "../hooks/useAuth";
import useEvents from "../hooks/useEvents";
import { Event } from "../types/event";
import { useRouter } from "next/navigation";

type EventProps = {
  event: Event;
};

/**
 * EventCard component displays event details and allows users to register/unregister for an event.
 * @param param - The props object.
 * @returns {JSX.Element} The rendered EventCard component.
 */
const EventCard = ({ event }: EventProps) => {
  // Register and unregister event functions
  const { register, unregister } = useEvents();
  const { user } = useAuth();
   const router = useRouter();

  // State variables
  const [isRegistered, setIsRegistered] = React.useState(false);
  const [isOwner, setIsOwner] = React.useState(false);

  // Check if user is registered or owner of the event
  React.useEffect(() => {
    if (!user || !event.participants) return;
    const participantIds = event.participants.map((ref: any) => ref.id);
    setIsRegistered(participantIds.includes(user.uid));
    setIsOwner(user.uid === event.owner);
  }, [event, user]);

  /**
   * Function to handle registration for an event
   */
  const handleRegister = async () => {
    const response = await register(event.id);
    if (response.success) {
      setIsRegistered(true);
    } else {
      alert("Failed to register");
    }
  };

  /**
   * Function to handle unregistering from an event
   */
  const handleUnregister = async () => {
    const response = await unregister(event.id);
    if (response.success) {
      setIsRegistered(false);
    } else {
      alert("Failed to unregister");
    }
  };

  /**
   * Function to handle deleting an event
   */
  const handleDeleteEvent = async () => {
    const response = { success: true, message: "Event deleted" };
    console.log(response);
    if (response.success) {
      router.push("/my_events");
    } else {
      alert("Failed to delete event");
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg p-8 space-y-4">
      <h2 className="text-3xl font-bold text-blue-600">{event.title}</h2>

      {/* Event date */}
      <p className="text-gray-600 text-xl flex items-center">
        <MdCalendarToday className="mr-2 text-lg" />
        <span className="font-medium">{event.date}</span>
      </p>

      {/* Event time */}
      <p className="text-gray-600 text-xl flex items-center">
        <MdAccessTime className="mr-2 text-lg" />
        <span className="font-medium">{event.time}</span>
      </p>

      {/* Event location */}
      <p className="text-gray-600 text-xl flex items-center">
        <MdLocationPin className="mr-2 text-xl" />
        <span className="font-medium">{event.location}</span>
      </p>

      {/* Event type */}
      <p className="text-gray-600 text-xl flex items-center">
        <MdCategory className="mr-2 text-xl" />
        <span className="font-medium">{event.type}</span>
      </p>

      {/* Event owner */}
      <p className="text-gray-600 text-xl flex items-center">
        <MdPerson className="mr-2 text-xl" />
        <span className="font-medium">{event.ownerName}</span>
      </p>

      {/* Event owner email */}
      <p className="text-gray-600 text-xl flex items-center">
        <MdMail className="mr-2 text-xl" />
        <span className="font-medium">{event.ownerEmail}</span>
      </p>

      {/* Event description */}
      <p className="text-gray-700 text-xl">{event.description}</p>

      {/* Register/Unregister button */}
      {!isOwner ? (
        <button
          onClick={isRegistered ? handleUnregister : handleRegister}
          className={`px-6 py-3 rounded-lg text-lg ${
            isRegistered
              ? "bg-red-500 hover:bg-red-700"
              : "bg-blue-500 hover:bg-blue-700"
          } text-white`}
        >
          {isRegistered ? "Unregister" : "Register"}
        </button>
      ) : (
        <button
          onClick={handleDeleteEvent}
          className="px-6 py-3 rounded-lg text-lg bg-red-500 hover:bg-red-700"
        >
          Delete
        </button>
      )}
    </div>
  );
};

export default EventCard;
