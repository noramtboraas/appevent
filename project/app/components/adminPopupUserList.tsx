import * as React from "react";
import { useState } from "react";
import { MdPerson } from "react-icons/md";
import { CustomUser } from "../types/customUser";
import { X, Plus, Check } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import translations from "../context/translations";

type AdminUserListProps = {
  users: CustomUser[];
  onClose: () => void;
  adminUsers: CustomUser[];
  toggleAdmin: (user: CustomUser) => void;
  buttonText: string;
};

/**
 * Admin user list component
 * @param param0 - The props for the component.
 * @returns {JSX.Element} The rendered component.
 */
const AdminUserList: React.FC<AdminUserListProps> = ({
  users,
  onClose,
  adminUsers,
  toggleAdmin,
  buttonText,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const { language } = useLanguage();

  // Filter users based on search query
  const filteredUsers = users.filter((user) =>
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
        placeholder={translations[language].searchuser}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full p-2 border rounded-lg text-gray-700 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* List of users */}
      <div className="max-h-80 overflow-y-auto pr-4">
        <ul className="space-y-6">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => {
              const isAdmin = adminUsers.some((u) => u.uid === user.uid);
              return (
                <li
                  key={user.uid}
                  className="p-4 border rounded-lg shadow-sm bg-gray-50 flex items-center justify-between"
                >
                  <span className="text-gray-800 text-xl flex items-center">
                    <MdPerson className="mr-2 text-gray-600 text-lg" />
                    {user.name || "Unknown User"}
                  </span>
                  <div className="flex items-center">
                    {isAdmin && (
                      <Check className="text-green-600 mr-2" size={20} />
                    )}
                    <button
                      onClick={() => toggleAdmin(user)}
                      className={`px-4 py-2 rounded-lg ${
                        isAdmin
                          ? "bg-red-500 hover:bg-red-600"
                          : "bg-blue-500 hover:bg-blue-600"
                      } text-white`}
                    >
                      {isAdmin ? <X size={20} /> : <Plus size={20} />}
                    </button>
                  </div>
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

export default AdminUserList;
