"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import EventList from "../components/eventlist";
import Header from "../components/header";
import Heading from "../components/eventlistHeader";
import useEvents from "../hooks/useEvents";
import useAuth from "../hooks/useAuth";
import { useState } from "react";
import { useEffect } from "react";
import { FaSpinner } from "react-icons/fa";
import AdminList from "../components/adminList";
import InviteUserList from "../components/inviteUserList";

export default function Administrate() {
  const [admins, setAdmins] = useState<string[]>(["Alice", "Bob", "Charlie"]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const removeAdmin = (name: string) => {
    setAdmins(admins.filter((admin) => admin !== name));
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div className="w-full max-w-3xl p-8 bg-white shadow-2xl rounded-3xl transition-transform duration-300">
      <h1 className="text-4xl font-semibold text-black mb-6 text-center">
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

        {/* Bruker den nye AdminList-komponenten */}
        <AdminList admins={admins} removeAdmin={removeAdmin} />

      {/* Popup for å invitere nye admins */}
      {isPopupOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <InviteUserList 
              users={[]} 
              onClose={() => setIsPopupOpen(false)} 
            />
          </div>
        )}
      </div>
    </div>
  );
}
