"use client";
import Header from "../components/navbar";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { useEffect } from "react";

/**
 * Profile view component
 * @returns {JSX.Element}
 */
const Profile = () => {
  const { user, userLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  /**
   * Function to handle logout
   * @returns {Promise<void>}
   */
  const handleLogout = async () => {
    logout();
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div className="w-full max-w-3xl p-10 bg-white shadow-xl rounded-3xl text-center">
        <h1 className="text-5xl font-extrabold text-blue-600">Welcome</h1>
        <h2 className="text-3xl font-semibold text-gray-700 mt-6">
          {user?.name || "no name"}
        </h2>
        <p className="text-lg text-gray-600 mt-2">
          {user?.email || "no email"}
        </p>

        <div className="mt-10 space-y-6 flex flex-col items-center">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white p-4 rounded-lg w-64"
            onClick={() => {
              handleLogout();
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
