
"use client";
import * as React from "react";
import Header from "../components/header";
import { useState, useEffect } from "react";
import BasicList from "../components/basicList";
import PopupUserList from "../components/popupUserList";
import { db } from "../config/firebase"; 
import { collection, getDocs, getFirestore, doc, updateDoc } from "firebase/firestore";
import { CustomUser } from "../types/customUser";
import useAuth from "../hooks/useAuth";

/**
 * The `Administrate` component manages user administration, allowing fetching users from Firestore,
 * displaying a list of admins, and adding/removing admin privileges.
 *
 * @component
 * @example
 * return <Administrate />
 *
 * @returns {JSX.Element} The rendered component.
 */

const Administrate = () => {
  const [users, setUsers] = useState<CustomUser[]>([]);
  const [admins, setAdmins] = useState<{ uid: string; name: string }[]>([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const {setAdmin} = useAuth();


  // Fetches users from firebase database
  useEffect(() => {
    const fetchUsers = async () => {
      const db = getFirestore();
      const usersCollection = collection(db, "users");
      const snapshot = await getDocs(usersCollection);
      
       const usersList: CustomUser[] = snapshot.docs.map((doc) => {
      const data = doc.data(); // Henter dataen riktig
      
      return {
        uid: doc.id,
        name: data.name ?? "Unknown",
        email: data.email ?? null,
        registeredEvents: data.registeredEvents ?? [],
        arrangedEvents: data.arrangedEvents ?? [],
        isAdmin: data.isAdmin ?? false,
        isSuperAdmin: data.isSuperAdmin ?? false,
      } as unknown as CustomUser;
    });

    setUsers(usersList);
    };

    fetchUsers();
  }, []);

  // Function that calls setUsers from useAuth and updates lists regarding admin
  // Adds admins
  const handleMakeAdmin = async (user: CustomUser) => {
    console.log("User object received:", user);
    try {
      const result = await setAdmin(user.uid, true);
      if (result.success) {
        setUsers((prevUsers) =>
          prevUsers.map((u) =>
            u.uid === user.uid ? { ...u, isAdmin: true } : u
          )
        );
      } else {
        alert(result.message); // Error message
      }
    } catch (error) {
      console.error("Error making user an admin:", error);
      alert("Something went wrong while making the user an admin.");
    }
  };

  // Function that calls setUsers from useAuth and updates lists regarding admin
  // Removes admins
  const handleRemoveAdmin = async (user: CustomUser) => {
    try {
      const result = await setAdmin(user.uid, false); // Setter isAdmin til true
      if (result.success) {
        setUsers((prevUsers) =>
          prevUsers.map((u) =>
            u.uid === user.uid ? { ...u, isAdmin: false } : u
          )
        );
      } else {
        alert(result.message); // Error message
      }
    } catch (error) {
      console.error("Error removing user from admin:", error);
      alert("Something went wrong while removing user as admin.");
    }
  };


  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div className="w-full max-w-3xl p-8 bg-white shadow-2xl rounded-3xl 
                  transition-transform duration-300 
                  max-h-[80vh] min-h-[500px] absolute top-24">
      <h1 className="text-4xl font-semibold text-black mb-6 text-center w-full max-h-screen ">
          Administrate
        </h1>

      {/* Add new admin section */}
      <div className="flex justify-center mb-6">
        <button
          onClick={() => setIsPopupOpen(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-md"
        >
          Add new admin
        </button>
      </div>

        {/* List of admins */}
        <div className="max-h-80 overflow-y-auto">
        <BasicList
          items={users.filter((user) => user.isAdmin)}
          onClickFunction={handleRemoveAdmin}
          renderItem={(user) => `${user.name}`}
          buttonText="Remove"
        />
        </div>

      {/* Popup to invite new admins */} 
      {isPopupOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <PopupUserList 
              users={users.filter((user) => !user.isAdmin)} 
              onClose={() => setIsPopupOpen(false)} 
              buttonText="Make admin"
              onClickUser={handleMakeAdmin} 
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default Administrate;
