"use client";
import Header from "../components/navbar";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { db } from "../config/firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";

const Profile = () => {
  const { user, userLoading, logout } = useAuth();
  const router = useRouter();
  const { language } = useLanguage();

  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [favoriteLocations, setFavoriteLocations] = useState<string[]>([]);

  // Predefined options
  const favoriteInterestsOptions = [
    "Sports",
    "Hiking",
    "Workouts",
    "Board games",
    "Comedy",
    "Case competitions",
    "Music",
    "Movies",
    "Painting",
    "Fashion",
    "Food",
  ];

  const favoriteLocationsOptions = [
    "Trondheim",
    "Oslo",
    "Bergen",
    "Stavanger",
    "Fredrikstad",
    "Tromsø",
  ];

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    if (user) {
      fetchUserPreferences();
    }
  }, [user]);

  //Fetch user preferences
  const fetchUserPreferences = async () => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      setSelectedInterests(data.selectedInterests || []);
      setFavoriteLocations(data.favoriteLocations || []);
    }
  };

  //Update user preferences
  const updateUserPreferences = async (field: string, values: string[]) => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, { [field]: values });
  };

  //Toggle interest
  const toggleInterest = async (interest: string) => {
    let updatedInterests;
    if (selectedInterests.includes(interest)) {
      updatedInterests = selectedInterests.filter((i) => i !== interest);
    } else {
      updatedInterests = [...selectedInterests, interest];
    }
    setSelectedInterests(updatedInterests);
    await updateUserPreferences("selectedInterests", updatedInterests);
  };

  //Toggle location
  const toggleLocation = async (location: string) => {
    let updatedLocations;
    if (favoriteLocations.includes(location)) {
      updatedLocations = favoriteLocations.filter((l) => l !== location);
    } else {
      updatedLocations = [...favoriteLocations, location];
    }
    setFavoriteLocations(updatedLocations);
    await updateUserPreferences("favoriteLocations", updatedLocations);
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8 pt-20">
      <Header />
      <div className="w-full max-w-3xl p-10 bg-white shadow-xl rounded-3xl text-center">
        <h1 className="text-5xl font-extrabold text-blue-600">
          {translations[language].welcome}
        </h1>
        <h2 className="text-3xl font-semibold text-gray-700 mt-6">
          {user?.name || "No Name"}
        </h2>
        <p className="text-lg text-gray-600 mt-2">
          {user?.email || "No Email"}
        </p>

        <div className="mt-10 space-y-6 flex flex-col items-center">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white p-4 rounded-lg w-64"
            onClick={logout}
            data-test-id="logout-button"
          >
            {translations[language].logout}
          </button>
        </div>

        {/* Favorite Interests */}
        <div className="mt-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            {translations[language].favinterests}
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {favoriteInterestsOptions.map((interest) => (
              <button
                key={interest}
                onClick={() => toggleInterest(translations[language].interestsList.find((i) => i.id === interest)?.id || "")}
                className={`px-4 py-2 border rounded-full transition-colors duration-200 flex items-center ${
                  selectedInterests.includes(interest)
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {translations[language].interestsList.find((i) => i.id === interest)?.label || "Not found"}
                {/* Correctly access label */}
                {selectedInterests.includes(interest) && (
                  <Check className="ml-2" size={16} />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Favorite Locations */}
        <div className="mt-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            {translations[language].favlocations}
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {favoriteLocationsOptions.map((location) => (
              <button
                key={location}
                onClick={() => toggleLocation(location)}
                className={`px-4 py-2 border rounded-full transition-colors duration-200 flex items-center ${
                  favoriteLocations.includes(location)
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {location}
                {favoriteLocations.includes(location) && (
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
