"use client";
import * as React from "react";
import Header from "../components/navbar";
import { useState } from "react";
import BasicList from "../components/adminUserList";
import AdminUserList from "../components/adminPopupUserList";
import { CustomUser } from "../types/customUser";
import useAuth from "../hooks/useAuth";
import { MdAdd } from "react-icons/md";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";

/**
 * Profile view component
 * @returns {JSX.Element} The rendered component.
 */
const Administrate = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const { setAdmin, allUsers } = useAuth();
  const {language} = useLanguage();

  /**
   * Function that makes a user an admin.
   * @param user - The user object to make an admin.
   */
  const handleMakeAdmin = async (user: CustomUser) => {
    try {
      const result = await setAdmin(user.uid, true);
      if (!result.success) {
        alert(result.message);
      }
    } catch (error) {
      console.error("Error making user an admin:", error);
      alert("Something went wrong while making the user an admin.");
    }
  };

  /**
   * Function that removes admin privileges from a user.
   * @param user - The user object to remove admin privileges from.
   */
  const handleRemoveAdmin = async (user: CustomUser) => {
    try {
      const result = await setAdmin(user.uid, false); // Setter isAdmin til true
      if (!result.success) {
        alert(result.message);
      }
    } catch (error) {
      console.error("Error removing user from admin:", error);
      alert("Something went wrong while removing user as admin.");
    }
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div
        className="w-full max-w-3xl p-8 bg-white shadow-2xl rounded-3xl 
              transition-transform duration-300 
              max-h-[80vh] min-h-[500px] absolute top-24"
      >
        <h1 className="text-4xl font-semibold text-blue-600 mb-6 text-center w-full max-h-screen">
          {translations[language].administrate}
        </h1>

        {/* Section for the "Current admins" title and add button */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-700">
            {translations[language].currentAdmins}
          </h2>

          {/* Button to add new admin */}
          <button
            onClick={() => setIsPopupOpen(true)}
            className="w-12 h-12 p-3 rounded-full bg-blue-500 hover:bg-blue-700 text-white ml-2 flex items-center justify-center"
            data-testid="add-admin"
          >
            <MdAdd className="text-xl" />
          </button>
        </div>

        {/* List of admins */}
        <div className="max-h-80 overflow-y-auto">
          {allUsers && allUsers.length > 0 && (
            <BasicList
              items={allUsers.filter((user) => user.isAdmin)}
              onClickFunction={handleRemoveAdmin}
              renderItem={(user) => `${user.name}`}
            />
          )}
        </div>

        {/* Popup to invite new admins */}
        {isPopupOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            {allUsers && allUsers.length > 0 && (
              <AdminUserList
                users={allUsers.filter((user) => !user.isAdmin)}
                onClose={() => setIsPopupOpen(false)}
                buttonText={translations[language].manageAdmins}
                toggleAdmin={handleMakeAdmin}
                adminUsers={[]}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Administrate;
