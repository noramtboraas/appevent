import * as React from 'react';

export type EventType = {
    id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  owner: string;
}

type EventProps = {
    event: EventType;
    onRegister: (eventId: string) => void;
    };





const EventCard: React.FC<EventProps> = ({ event, onRegister }) => {
    return (
        <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold">{event.title}</h2>
            <p className="text-gray-500 text-sm">{event.description}</p>
            <p className="text-gray-500 text-sm">{event.date}</p>
            <p className="text-gray-500 text-sm">{event.location}</p>
            <p className="text-gray-500 text-sm">{event.owner}</p>
            <button
                onClick={() => onRegister(event.id)}
                 className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                Register
            </button>
        </div>
    )

interface MyButtonProps {
    title: string;
    registered: boolean;
}

}

export default EventCard;