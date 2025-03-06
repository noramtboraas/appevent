"use client";
import React from "react";
import { MdPerson } from "react-icons/md";

interface AttendeeListProps {
  attendees: string[];
}

const AttendeeList: React.FC<AttendeeListProps> = ({ attendees }) => {
  return (
    <div className="w-full p-4 bg-white shadow-md rounded-lg mt-6">
      <h2 className="text-2xl font-semibold text-gray-700 mb-4">Attendees</h2>
      {attendees.length > 0 ? (
        <ul className="space-y-4">
          {attendees.map((name, index) => (
            <li key={index} className="flex items-center">
              <MdPerson className="mr-2 text-gray-600 text-xl" />
              <span className="text-lg text-gray-800">{name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No attendees yet.</p>
      )}
    </div>
  );
};

export default AttendeeList;