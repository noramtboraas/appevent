"use client";
import React, { useState } from "react";
import { MdPerson } from "react-icons/md";
import { X } from "lucide-react";
import { CustomUser } from "../types/customUser";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";

interface AttendeeListProps {
  users: CustomUser[];
  onClose: () => void;
  buttonText: string;
}

const AttendeeList: React.FC<AttendeeListProps> = ({
  users,
  onClose,
  buttonText,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const {language} = useLanguage();

  // Filter attendees based on search query
  const filteredAttendees = users.filter((user) =>
    user.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-1/2 max-w-lg p-4 bg-white shadow-md rounded-lg relative">
      {/* Close button in the left corner */}
      <button
        className="absolute top-5 left-4 text-gray-500 hover:text-gray-700"
        onClick={onClose}
      >
        <X size={24} />
      </button>

      <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">
        {buttonText}
      </h2>

      {/* Search bar */}
      <input
        type="text"
        placeholder={translations[language].noattendees}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full p-2 border rounded-lg text-gray-700 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* List of attendees */}
      <div className="max-h-80 overflow-y-auto pr-4">
        <ul className="space-y-6">
          {filteredAttendees.length > 0 ? (
            filteredAttendees.map((user, index) => (
              <li
                key={index}
                className="p-4 border rounded-lg shadow-sm bg-gray-50 flex items-center justify-between"
              >
                <span className="text-gray-800 text-xl flex items-center">
                  <MdPerson className="mr-2 text-gray-600 text-lg" />
                  {user.name || "Unknown User"}
                </span>
              </li>
            ))
          ) : (
            <p className="text-gray-600 text-lg text-center">
              {translations[language].noattendees}
            </p>
          )}
        </ul>
      </div>
    </div>
  );
};

export default AttendeeList;

