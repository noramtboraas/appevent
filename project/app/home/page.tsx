"use client";

import Header from "../components/header";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";

const Home = () => {
  const { user } = useAuth();
  const router = useRouter();

  // Uncomment the following effect to redirect if not logged in
  // useEffect(() => {
  //   if (!user) {
  //     router.push("/login");
  //   }
  // }, [user, router]);

  return (
    <div className="pt-16 bg-white">
      <Header />
      <div className="bg-white min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-semibold mb-6">Home</h1>
        <button
          className="bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-colors duration-200"
          onClick={() => router.push("/createEvent")}
        >
          Create Event
        </button>
      </div>
    </div>
  );
};

export default Home;