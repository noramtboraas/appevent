"use client";

import Header from "../components/header";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { useEffect, useState } from "react";

const Profile = () => {
  const { user } = useAuth();
  const router = useRouter();

  // Redirect if no user
  useEffect(() => {
    if (!user) {
      //router.push("/login");
      //TODO
    }
  }, [user, router]);

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8 " >
      <Header />
      <div className="w-full max-w-3xl p-10 bg-white shadow-2xl rounded-3xl text-center hover:scale-105 transition-transform duration-300">
        <h1 className="text-4xl font-semibold text-blue-600">Welcome,</h1> 
        <h2 className="text-3xl font-bold text-black-600 mt-4">
          {user?.name || "no name"}
        </h2>
        <p className="text-lg text-gray-500 mt-2">{user?.email || "no email"}</p>

        <div className="mt-8 space-y-4 flex flex-col items-center">
         

          <button
            className="bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 w-1/2"
            onClick={() => {
              // My activities logic here
            }}
          >
            My activities
          </button>

          <button
            className="bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 w-1/2"
            onClick={() => {
              // Logout logic here
              router.push("/login")
            }}
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;