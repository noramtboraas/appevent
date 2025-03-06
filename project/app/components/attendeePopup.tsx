"use client";
import React from "react";
import { MdPerson } from "react-icons/md";
import { X } from "lucide-react";

interface AttendeePopupProps {
  attendees: string[];
  onClose: () => void;
}

const AttendeePopup: React.FC<AttendeePopupProps> = ({ attendees, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="w-1/2 max-w-lg p-4 bg-white shadow-md rounded-lg relative">
        {/* Close button */}
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          <X size={24} />
        </button>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">
          Attendees
        </h2>
        <ul className="max-h-80 overflow-y-auto space-y-4">
          {attendees.length > 0 ? (
            attendees.map((name, index) => (
              <li
                key={index}
                className="flex items-center p-2 border rounded-lg bg-gray-50"
              >
                <MdPerson className="mr-2 text-gray-600 text-xl" />
                <span className="text-lg text-gray-800">{name}</span>
              </li>
            ))
          ) : (
            <p className="text-gray-500 text-center">No attendees yet.</p>
          )}
        </ul>
      </div>
    </div>
  );
};

export default AttendeePopup;