import * as React from "react";
import { useState, useEffect} from "react";
import { MdPerson, MdEmail, MdEvent } from "react-icons/md";
import { CustomUser } from "../types/customUser";
import { X, Plus } from "lucide-react";
import useAuth from "../hooks/useAuth";
type UserListProps = {
  users: CustomUser[];
  onClose: () => void;
  invitedUsers: CustomUser[];
  toggleInvite: (uid: string) => void;
};
  const InviteUserList: React.FC<UserListProps> = ({ users, onClose, invitedUsers, toggleInvite }) => {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState("");
  // Filter users based on search query
    const filteredUsers = users
    .filter((u) => u.uid !== user?.uid)
    .filter((user) => user.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );
    return (
      <div className="w-1/2 max-w-lg p-4 bg-white shadow-md rounded-lg relative">
        {/* Close-button */}
        <button 
          className="absolute top-5 right-4 bg-blue-500 text-white px-3 rounded-lg hover:bg-blue-600"
          onClick={onClose}
        >
          Save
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
            filteredUsers.map((user) => {
              const isInvited = invitedUsers.some((u) => u.uid === user.uid);
              return (
                <li key={user.uid} className="p-4 border rounded-lg shadow-sm bg-gray-50 flex items-center justify-between">
                  <span className="text-gray-800 text-xl">{user.name || "Unknown User"}</span>
                  {/* Invite / Uninvite-knapp */}
                  <button
                    onClick={() => toggleInvite(user.uid)}
                    className={`px-4 py-2 rounded-lg ${isInvited ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600"} text-white`}
                  >
                    {isInvited ? <X size={20} /> : <Plus size={20} />}
                  </button>
                </li>
              );
            })
          ) : (
            <p className="text-gray-600 text-lg text-center">No users found.</p>
          )}
        </ul>
      </div>
      </div>
    );
  };
  
export default InviteUserList;
