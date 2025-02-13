"use client";
import * as React from "react";

// represents an event with various details
export type EventType = {
  id: string; //the id of event, will be automatically generated from database
  title: string;
  type: string;
  description?: string; 
  date: Date;
  location: string;
  owner: string; //who is arranging the event
};

// props for the event component
type EventProps = {
  event: EventType;
};

//EventCard component displays detailed information about an event and allows users to register or unregister.
const EventCard = ({ event }: EventProps) => {
  const [registered, setRegistered] = React.useState(false);

  const handleRegister = () => {
    setRegistered(!registered);
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg p-8 space-y-4">
      <h2 className="text-3xl font-bold text-gray-800">{event.title}</h2>
      <button
        onClick={handleRegister}
        className={`px-6 py-3 rounded-lg text-lg ${registered ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'} text-white`}
      >
        {registered ? "Unregister" : "Register"}
      </button>
      <p className="text-gray-600 text-base">Date: <span className="font-medium">{event.date.toLocaleDateString()}</span></p>
      <p className="text-gray-600 text-base">Location: <span className="font-medium">{event.location}</span></p>
      <p className="text-gray-600 text-base">Type: <span className="font-medium">{event.type}</span></p>
      <p className="text-gray-600 text-base">Arranged by: <span className="font-medium">{event.owner}</span></p>
      <p className="text-gray-700 text-lg">{event.description}</p>
    </div>
  );
}

export default EventCard;
