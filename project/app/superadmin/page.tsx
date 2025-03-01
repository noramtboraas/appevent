"use client";
import React from "react";
import { useRouter } from "next/navigation";
import EventList from "../components/eventlist";
import Header from "../components/header";
import useEvents from "../hooks/useEvents";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";
import Heading from "../components/eventlistHeader";
import { FaSpinner } from "react-icons/fa";
import InviteUserList from "../components/inviteUserList";

const SuperAdminPage: React.FC = () => {

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center" >
          <div className="w-full max-w-lg">
            <Header />
            <InviteUserList users={[]} onClose={() => {}} />
          </div>
        </div>
      );
return;
}

export default SuperAdminPage;