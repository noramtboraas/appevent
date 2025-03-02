import * as React from "react";
import { useState, useEffect} from "react";
import { MdPerson, MdEmail, MdEvent } from "react-icons/md";
import { CustomUser } from "../types/customUser";
import { X } from "lucide-react";

type UserListProps = {
  users: CustomUser[];
  onClose: () => void;
};

  const InviteUserList: React.FC<UserListProps> = ({ users, onClose }) => {
    const [searchQuery, setSearchQuery] = useState("");

  // Filter users based on search query
    const filteredUsers = users.filter((user) =>
    user.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

    return (
      <div className="w-1/2 max-w-lg p-4 bg-white shadow-md rounded-lg relative">
        {/* Close-button */}
        <button 
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          <X size={24} />
        </button>
  
        <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">
          Invite your friends!
        </h2>
  
        {/* Searchbar */}
      <input
        type="text"
        placeholder="Search for a user..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full p-2 border rounded-lg text-gray-700 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

        {/* List of users */}
        <div className="max-h-80 overflow-y-auto pr-4">
          <ul className="space-y-6">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user, index) => (
              <li key={index} className="p-4 border rounded-lg shadow-sm bg-gray-50">
                <p className="text-gray-800 text-xl flex items-center relative">
                  <MdPerson className="mr-2 text-gray-600 text-lg" />
                  {user.name || "Unknown User"}
  
                  <button className="absolute right-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                    Invite
                  </button>
                </p>
              </li>
            ))
           ) : (
              <p className="text-gray-600 text-lg text-center">
                No users found.
              </p>
            )}
          </ul>
        </div>
      </div>
    );
  };
  
export default InviteUserList;
