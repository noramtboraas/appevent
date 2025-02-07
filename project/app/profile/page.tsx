"use client";

import Header from "../components/header";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";

const Profile = () => {

  const { user } = useAuth();
  const router = useRouter();
  
  // useEffect(() => {
  //   if (!user) {
  //     router.push("/login");
  //   }
  // }, [user, router]);

  return (
    <div className="pt-16 bg-white">
      <Header />
      <div className="bg-white min-h-screen">
      <h1 className="text-2xl font-semibold mb-6">Profile</h1>
      </div>
    </div>
  );
};

export default Profile;