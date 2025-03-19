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
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MdDelete, MdEdit } from "react-icons/md";
import { IoMdGlobe, IoMdLock } from "react-icons/io";
import { useState } from "react";
import RegiseredUserPopupList from "./registeredUserPopupList";
import { CustomUser } from "../types/customUser";
import EventComments from "./eventComments";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";

type EventProps = {
  event: Event;
};

/**
 * EventCard component displays event details and allows users to register/unregister for an event.
 * @param param - The props object.
 * @returns {React.JSX.Element} The rendered EventCard component.
 */
const EventCard = ({ event }: EventProps) => {
  // Register and unregister event functions
  const { register, unregister, deleteEvent, fetchRegisteredUsers } =
    useEvents();
  const { user } = useAuth();
  const router = useRouter();
  const {language} = useLanguage();

  // State variables
  const [isRegistered, setIsRegistered] = React.useState(false);
  const [isOwner, setIsOwner] = React.useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState<CustomUser[]>([]);

  useEffect(() => {
    const fetchRegisteredUsersList = async (id: string) => {
      try {
        const result = await fetchRegisteredUsers(id);
        if (result && Array.isArray(result)) {
          setRegisteredUsers(result);
        } else {
          setRegisteredUsers([]);
        }
      } catch (error) {
        setRegisteredUsers([]);
      }
    };

    if (event?.id) {
      fetchRegisteredUsersList(event.id);
    }
  }, [event.id, fetchRegisteredUsers]);

  useEffect(() => {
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
      alert(translations[language].registerfail);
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
      alert(translations[language].unregisterfail);
    }
  };

  /**
   * Function to handle deleting an event
   */
  const handleDeleteEvent = async () => {
    const response = await deleteEvent(event.id);
    if (response.success) {
      router.push("/created_events");
    } else {
      alert(translations[language].deletefail);
    }
  };

  /**
   * Function to handle editing an event
   */
  const handleEditEvent = () => {
    router.push(`/edit_event/${event.id}`);
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg p-8 space-y-4 mt-20">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-blue-600">{event.title}</h2>
        {event.isExclusive ? (
          <IoMdLock className="mr-2 w-6 h-6 text-gray-500" />
        ) : (
          <IoMdGlobe className="mr-2 w-6 h-6 text-gray-500" />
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
        <span className="font-medium">{translations[language].typeList.find((i) => i.id === event.type)?.label || "Not found"}</span>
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

      {/* Event Tags */}
      {event.tags && event.tags.length > 0 && (
        <div className="mt-4">
          <div className="flex flex-wrap gap-2 mt-2">
            {event.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 text-sm font-medium bg-blue-100 text-blue-700 rounded-full"
              >
                {translations[language].interestsList.find((i) => i.id === tag)?.label || "Not found"}
              </span>
            ))}
          </div>
        </div>
      )}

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
            {isRegistered ? translations[language].unregister : translations[language].register}
          </button>
        )}
        {/* Button to show attendee popup */}
        <button
          className={`${
            user && isOwner ? "w-full" : "w-56"
          } px-6 py-3 rounded-lg text-lg bg-blue-500 hover:bg-blue-700 text-white`}
          onClick={() => setIsPopupOpen(true)}
        >
          {translations[language].showattendees}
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
      {isPopupOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <RegiseredUserPopupList
            users={registeredUsers}
            onClose={() => setIsPopupOpen(false)}
            buttonText={translations[language].attendees}
          />
        </div>
      )}
      <div>
          <EventComments eventId= {event.id} eventOwnerId= {event.owner} />
    </div>
    </div>
  );
};

export default EventCard;
