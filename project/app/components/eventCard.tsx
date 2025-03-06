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
import { MdDelete, MdEdit } from "react-icons/md";
import { IoMdGlobe, IoMdLock } from "react-icons/io";
import { useState } from "react";
import AttendeeList from "../components/attendeeList"; // Using your existing AttendeeList component
import { X } from "lucide-react";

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
  const { register, unregister, deleteEvent, fetchRegisteredNames } = useEvents();
  const { user } = useAuth();
  const router = useRouter();

  // State variables
  const [isRegistered, setIsRegistered] = React.useState(false);
  const [isOwner, setIsOwner] = React.useState(false);
  const [showAttendees, setShowAttendees] = useState(false);
  const [attendees, setAttendees] = useState<string[]>([]);

  React.useEffect(() => {
    const fetchNames = async () => {
      const result = await fetchRegisteredNames(event.id);
      if (result?.success) {
        setAttendees(result.registeredNames || []);
      }
    };
  
    fetchNames();
  }, [event.id]);


  // Check if user is registered or owner of the event
  // Registration check remains unchanged as it maps over stored DocumentReferences
  React.useEffect(() => {
    if (!user || !event.participants) return;
    const participantIds = event.participants.map((ref: any) =>
      typeof ref === "string" ? ref : ref.id
    );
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
   * Function to handle registration for an event
   */
  const handleFetchList = async () => {
    setShowAttendees(true)
    const result = await fetchRegisteredNames(event.id);
      if (result?.success) {
        setAttendees(result.registeredNames || []);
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
    const response = await deleteEvent(event.id);
    if (response.success) {
      router.push("/my_events");
    } else {
      alert("Failed to delete event");
    }
  };

  /**
   * Function to handle editing an event
   */
  const handleEditEvent = () => {
    // TODO
  };

  


  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg p-8 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-blue-600">{event.title}</h2>
        {event.isExclusive ? (
          <IoMdLock className="mr-2 w-6 h-6 text-gray-500"/> ) : (
          <IoMdGlobe className="mr-2 w-6 h-6 text-gray-500"/>
        )}
      </div>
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

      {/* Register/Unregister and Delete/Edit buttons */}
      <div className="flex items-center justify-between">
        {/* If user exists and is not the owner, show Register/Unregister button */}
        {user && !isOwner && (
          <button
            onClick={isRegistered ? handleUnregister : handleRegister}
            className={`w-52 px-6 py-3 rounded-lg text-lg ${
              isRegistered
                ? "bg-red-500 hover:bg-red-700"
                : "bg-green-500 hover:bg-green-700"
            } text-white`}
          >
            {isRegistered ? "Unregister" : "Register"}
          </button>
        )}
         {/* Button to show attendee popup */}
        <button
        className={`${
          user && isOwner ? "w-full" : "w-56"
        } px-6 py-3 rounded-lg text-lg bg-blue-500 hover:bg-blue-700 text-white`}
    //className="w-52 px-6 py-3 rounded-lg text-lg bg-blue-500 hover:bg-blue-700 text-white"

          onClick={() => handleFetchList()}
        >
          Show Attendees
        </button>
      </div>


      <div className="flex justify-end gap-2">

        {/* If user is an admin and not the owner, show Delete button */}
        {user && user.isAdmin && !isOwner && (
          <button
            onClick={handleDeleteEvent}
            className="p-3 rounded-full bg-red-500 hover:bg-red-700 text-white ml-2"
            data-testid="delete-event"
          >
            <MdDelete className="text-2xl" />
          </button>
        )}
      </div>


        {/* If user is the owner, show Edit and Delete buttons */}
        {user && isOwner && (
          <div className="flex justify-end gap-2">
            <button
              onClick={handleDeleteEvent}
              className="p-3 rounded-full bg-red-500 hover:bg-red-700 text-white"
              data-testid="delete-event"
            >
              <MdDelete className="text-2xl" />
            </button>
            <button
              className="p-3 rounded-full bg-blue-500 hover:bg-blue-700 text-white"
              onClick={handleEditEvent}
              data-testid="edit-event"
            >
              <MdEdit className="text-2xl" />
            </button>
          </div>
        )}
     

     

      {/* Attendee Popup */}
      {showAttendees && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-1/2 max-w-lg p-4 bg-white shadow-md rounded-lg relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              onClick={() => setShowAttendees(false)}
              
            >
              <X size={24} />
            </button>
            <AttendeeList attendees={attendees} />
          </div>
        </div>
      )}
    </div>
  );
};

export default EventCard;
