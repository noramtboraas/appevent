import * as React from "react";
import { useState, useEffect} from "react";
import { MdPerson, MdEmail, MdEvent } from "react-icons/md";
import { CustomUser } from "../types/customUser";
import { X } from "lucide-react";

type UserListProps = {
  users: CustomUser[];
  onClose: () => void;
};

const handleInvite = async () => {
    // const response = await invite(user.id);
    // if (response.success) {
    //   setIsInvited(true);
    // } else {
    //   alert("Failed to register");
    // }
  };

  const handleUninvite = async () => {
    // const response = await uninvite(user.id);
    // if (response.success) {
    //   setIsUninvited(false);
    // } else {
    //   alert("Failed to unregister");
    // }
  };

const InviteUserList: React.FC<UserListProps> = ({ users, onClose }) => {

    // // const [invitedUsers, setInvitedUsers] = useState<Record<string, boolean>>({});
    // // const toggleInvite = (userId: string) => {
    //     setInvitedUsers((prev) => ({
    //     ...prev,
    //     [userId]: !prev[userId],
    //     }));
    // };
  return (
    <div className="w-1/2 mx-auto p-4 bg-white shadow-md rounded-lg relative">
      <button 
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
        onClick={onClose}
      >
        <X size={24} />
      </button>
      <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">User List</h2>
      <ul className="space-y-6">
        {users.map((user, index) => (
          <li key={index} className="p-4 border rounded-lg shadow-sm bg-gray-50">
            <p className="text-gray-800 text-xl flex items-center relative">
              <MdPerson className="mr-2 text-gray-600 text-lg" />
              {user.name || "Unknown User"}

            <button className="absolute right-2 bg-blue-500 text-white px-4 py-2 rounded-lg mt-2 hover:bg-blue-600">
              Invite
            </button>
            </p>

          </li>
        ))}
      </ul>
      
    </div>
  );
};

export default InviteUserList;
