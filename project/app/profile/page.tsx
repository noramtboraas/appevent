"use client";
import Header from "../components/navbar";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { useEffect, useState } from "react";
import { Check } from "lucide-react"; // Import the Check icon

const Profile = () => {
  const { user, userLoading, logout } = useAuth();
  const router = useRouter();

  // Explicitly type selectedInterests as an array of strings
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  
  // Predefined list of interests
  const favoriteInterestsOptions = [
    "Sports",
    "Hiking",
    "Workouts",
    "Board Games",
    "Comedy",
    "Case Competitions",
    "Music", 
    "Movies",
    "Painting",
    "Fashion",
    "Food"
  ];

  // Predfined list of locations
  const favoriteLocations = [
    "Trondheim",
  "Oslo",
  "Bergen",
  "Stavanger",
  "Fredrikstad",
  "Tromsø",
  ]
  

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  /**
   * Toggles the selection state of an interest tag.
   * @param {string} interest - The interest to toggle.
   */
  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  // /**
  //  * Toggles the selection state of an interest tag.
  //  * @param {string} interest - The interest to toggle.
  //  */
  // const toggleLocations = (locations: string) => {
  //   if (selectedInterests.includes(locations)) {
  //     setSelectedInterests(selectedInterests.filter((i) => i !== locations));
  //   } else {
  //     setSelectedInterests([...selectedInterests, locations]);
  //   }
  // };


  /**
   * Handles user logout.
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
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>

        {/* Favorite Interests Section */}
        <div className="mt-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            Select Your Favorite Interests
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {favoriteInterestsOptions.map((interest) => (
              <button
                key={interest}
                onClick={() => toggleInterest(interest)}
                className={`px-4 py-2 border rounded-full transition-colors duration-200 flex items-center ${
                  selectedInterests.includes(interest)
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {interest}
                {selectedInterests.includes(interest) && (
                  <Check className="ml-2" size={16} />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Favorite locations Section */}
        <div className="mt-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            Select Your Favorite Locations
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {favoriteLocations.map((interest) => (
              <button
                key={interest}
                onClick={() => toggleInterest(interest)}
                className={`px-4 py-2 border rounded-full transition-colors duration-200 flex items-center ${
                  selectedInterests.includes(interest)
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {interest}
                {selectedInterests.includes(interest) && (
                  <Check className="ml-2" size={16} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;