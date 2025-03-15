"use client";
import { useState, useEffect } from "react";
import Header from "../components/navbar";
import useEvents from "../hooks/useEvents";
import useAuth from "../hooks/useAuth";
import { AlertTriangle } from "lucide-react";
import { convertFirestoreTimestamp } from "../utilities/timeUtilities";
import { useRouter } from "next/navigation";
import { FormErrors } from "../types/formErrors";
import InviteUserList from "../components/invitePopupUserList";
import { CustomUser } from "../types/customUser";
import TagPopUpList from "../components/tagPopUpList";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";

/**
 * CreateEvent component - Allows users to create an event.
 * @returns {JSX.Element} The rendered CreateEvent component.
 */
const CreateEvent: React.FC = () => {
  const { user, userLoading, allUsers } = useAuth();
  const router = useRouter();
  const { createEvent } = useEvents();
  const {language} = useLanguage();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  // State variables
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [customType, setCustomType] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [success, setSuccess] = useState("");
  const [isExclusive, setIsExclusive] = useState(false);
  const [isInvitedUserPopUpOpen, setIsInvitedUserPopUpOpen] = useState(false);
  const [invitedUsers, setInvitedUsers] = useState<CustomUser[]>([]);
  const [errors, setErrors] = useState<FormErrors>({
    title: "",
    description: "",
    type: "",
    customType: "",
    date: "",
    time: "",
    location: "",
    customLocation: "",
    invitedUsers: "",
  });

  const [tags, setTags] = useState<string[]>([
    "Workouts",
    "Board games",
    "Comedy",
    "Case competitions",
    "Concerts",
    "Club parties",
    "Movies",
    "Theatre",
  ]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isTagsPopUpOpen, setIsTagsPopUpOpen] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Predefined options for event type and location
  const eventTypeOptions = [
    "Conference",
    "Workshop",
    "Concert",
    "Club Party",
    "Comedy",
    "Other",
  ];

  const locationOptions = [
    "Trondheim",
    "Oslo",
    "Bergen",
    "Stavanger",
    "Fredrikstad",
    "Tromsø",
    "Other",
  ];

  /**
   * Toggles the invite status of a user.
   * @param {string} userId - The user id.
   */
  const toggleInvite = (uid: string) => {
    setInvitedUsers((prevInvitedUsers) => {
      if (prevInvitedUsers.some((user) => user.uid === uid)) {
        return prevInvitedUsers.filter((user) => user.uid !== uid);
      } else {
        const invitedUser = allUsers.find((user) => user.uid === uid);
        return invitedUser
          ? [...prevInvitedUsers, invitedUser]
          : prevInvitedUsers;
      }
    });
  };

  /**
   * Function to handle creating an event
   * @returns {Promise<void>}
   */
  const handleCreateEvent = async () => {
    const newErrors: FormErrors = {
      title: "",
      description: "",
      type: "",
      customType: "",
      date: "",
      location: "",
      customLocation: "",
      time: "",
      invitedUsers: "",
    };

    if (isExclusive && invitedUsers.length === 0) {
      newErrors.invitedUsers =
        translations[language].atleastoneuser;
      setErrors(newErrors);
    }

    if (!title.trim()) {
      newErrors.title = translations[language].titlereq;
    }

    if (!description.trim()) {
      newErrors.description = translations[language].descriptionreq;
    }

    if (!type) {
      newErrors.type = translations[language].typereq;
    } else if (type === "Other" && !customType.trim()) {
      newErrors.customType = translations[language].customreq;
    }

    if (!date) {
      newErrors.date = translations[language].datereq;
    }

    if (!time) {
      newErrors.time = translations[language].timereq;
    }

    if (!location) {
      newErrors.location = translations[language].locreq;
    } else if (location === "Other" && !customLocation.trim()) {
      newErrors.customLocation = translations[language].customlocreq;
    }

    setErrors(newErrors);

    if (Object.values(newErrors).some((errMsg) => errMsg)) return;

    const timestamp = convertFirestoreTimestamp(date, time);

    if (timestamp < new Date()) {
      newErrors.date = translations[language].datetimefuture;
      newErrors.time = translations[language].datetimefuture;
    }

    setErrors(newErrors);

    if (Object.values(newErrors).some((errMsg) => errMsg)) return;

    const finalType = type === "Other" ? customType : type;
    const finalLocation = location === "Other" ? customLocation : location;

    const response = await createEvent(
      timestamp,
      description,
      finalLocation,
      title,
      finalType,
      isExclusive,
      invitedUsers.map((user) => user.uid),
      selectedTags,
    );

    if (response.success) {
      setSuccess(translations[language].eventsuccess);
      setTitle("");
      setDescription("");
      setType("");
      setCustomType("");
      setDate("");
      setTime("");
      setLocation("");
      setCustomLocation("");
      setInvitedUsers([]);
      setErrors({
        title: "",
        description: "",
        type: "",
        customType: "",
        date: "",
        location: "",
        customLocation: "",
        time: "",
        invitedUsers: "",
      });
    } else {
      alert(translations[language].eventfail);
    }
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div className="w-full max-w-3xl p-8 bg-white shadow-2xl rounded-3xl transition-transform duration-300 mt-11">
        <h1 className="text-4xl font-semibold text-blue-600 mb-6 text-center">
          {translations[language].createevent}
        </h1>

        {/* Title input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">{translations[language].title}</label>
          <div className="relative">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (!title.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    title: translations[language].titlereq,
                  }));
                }
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, title: "" }))}
              placeholder={translations[language].entertitle}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.title
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            {errors.title && (
              <AlertTriangle
                className="absolute inset-y-0 right-5 my-auto text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">{errors.title}</p>
          )}
        </div>

        {/* Description input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">{translations[language].description}</label>
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => {
                if (!description.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    description: translations[language].descriptionreq,
                  }));
                }
              }}
              onFocus={() =>
                setErrors((prev) => ({ ...prev, description: "" }))
              }
              placeholder={translations[language].enterdescription}
              rows={4}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.description
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            {errors.description && (
              <AlertTriangle
                className="absolute bottom-3 right-3 text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description}</p>
          )}
        </div>

        {/* Type input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">{translations[language].eventtype}</label>
          <div className="relative">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              onBlur={() => {
                if (!type) {
                  setErrors((prev) => ({
                    ...prev,
                    type: translations[language].typereq,
                  }));
                } else if (type === "Other" && !customType.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    customType: translations[language].customreq,
                  }));
                }
              }}
              onFocus={() => {
                setErrors((prev) => ({ ...prev, type: "" }));
              }}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.type
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            >
              <option value="" disabled>
                {translations[language].selecttype}
              </option>
              {eventTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.type && (
              <AlertTriangle
                className="absolute inset-y-0 right-5 my-auto text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.type && (
            <p className="text-red-500 text-sm mt-1">{errors.type}</p>
          )}
        </div>

        {/* Custom type */}
        {type === "Other" && (
          <div className="mb-4 relative">
            <label className="block text-gray-700">{translations[language].customtype}</label>
            <div className="relative">
              <input
                type="text"
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                onBlur={() => {
                  if (!customType.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      customType: translations[language].customreq,
                    }));
                  }
                }}
                onFocus={() =>
                  setErrors((prev) => ({ ...prev, customType: "" }))
                }
                placeholder={translations[language].entercustomtype}
                className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                  errors.customType
                    ? "border-red-300 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.customType && (
                <AlertTriangle
                  className="absolute inset-y-0 right-5 my-auto text-red-500"
                  size={20}
                />
              )}
            </div>
            {errors.customType && (
              <p className="text-red-500 text-sm mt-1">{errors.customType}</p>
            )}
          </div>
        )}

        {/* Private event checkbox */}
        <div className="mb-4">
          <label className="flex items-center text-gray-700">
            <input
              type="checkbox"
              style={{ transform: "scale(1.3)", margin: "10px" }}
              checked={isExclusive}
              onChange={(e) => setIsExclusive(e.target.checked)}
              className="mr-2"
              data-testid="private-event-checkbox"
            />
            {translations[language].privateevent}
          </label>
        </div>

        {/* Invite friends button */}
        {isExclusive && (
          <>
            <button
              type="button"
              data-testid="invite-users-button"
              className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full mb-2"
              onClick={() => {
                setIsInvitedUserPopUpOpen(true);
              }}
            >
              {translations[language].invitefriends}
            </button>
            {errors.invitedUsers && (
              <p className="text-red-500 text-sm mt-1">{errors.invitedUsers}</p>
            )}
          </>
        )}

        {/* Date input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">{translations[language].date}</label>
          <div className="relative">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              onBlur={() => {
                if (!date) {
                  setErrors((prev) => ({ ...prev, date: translations[language].datereq }));
                }
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, date: "" }))}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.date
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            {errors.date && (
              <AlertTriangle
                className="absolute inset-y-0 right-9 my-auto text-red-500"
                size={20}
              />
            )}
            {errors.date && (
              <p className="text-red-500 text-sm mt-1">{errors.date}</p>
            )}
          </div>
        </div>

        {/* Time input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">{translations[language].time}</label>
          <div className="relative">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              onBlur={() => {
                if (!time) {
                  setErrors((prev) => ({ ...prev, time: translations[language].timereq }));
                }
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, time: "" }))}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.date
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            {errors.time && (
              <AlertTriangle
                className="absolute inset-y-0 right-9 my-auto text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.time && (
            <p className="text-red-500 text-sm mt-1">{errors.time}</p>
          )}
        </div>

        {/* Location input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">{translations[language].location}</label>
          <div className="relative">
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onBlur={() => {
                if (!location) {
                  setErrors((prev) => ({
                    ...prev,
                    location: translations[language].locreq,
                  }));
                } else if (location === "Other" && !customLocation.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    customLocation: translations[language].customlocreq,
                  }));
                }
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, location: "" }))}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.location
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
            >
              <option value="" disabled>
              {translations[language].selectlocation}
              </option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            {errors.location && (
              <AlertTriangle
                className="absolute inset-y-0 right-5 my-auto text-red-500"
                size={20}
              />
            )}
          </div>
          {errors.location && (
            <p className="text-red-500 text-sm mt-1">{errors.location}</p>
          )}
        </div>

        {/* Tags input */}
        <div className="mb-4 relative">
          <button
            type="button"
            className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full mb-2"
            onClick={() => {
              setIsTagsPopUpOpen(true);
            }}
          >
            {translations[language].selecttags}
          </button>
        </div>

        {/* Custom location */}
        {location === "Other" && (
          <div className="mb-4 relative">
            <label className="block text-gray-700">{translations[language].customlocation}</label>
            <div className="relative">
              <input
                type="text"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                onBlur={() => {
                  if (!customLocation.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      customLocation: translations[language].customlocreq,
                    }));
                  }
                }}
                onFocus={() =>
                  setErrors((prev) => ({ ...prev, customLocation: "" }))
                }
                placeholder="Enter your custom location"
                className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                  errors.customLocation
                    ? "border-red-300 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {errors.customLocation && (
                <AlertTriangle
                  className="absolute inset-y-0 right-5 my-auto text-red-500"
                  size={20}
                />
              )}
            </div>
            {errors.customLocation && (
              <p className="text-red-500 text-sm mt-1">
                {errors.customLocation}
              </p>
            )}
          </div>
        )}

        {/* Tags input */}
        <div className="mb-4 relative">
          <button
            type="button"
            data-testid="invite-users-button"
            className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full mb-2"
            onClick={() => {
              setIsTagsPopUpOpen(true);
            }}
          >
            {translations[language].selecttags}
          </button>
        </div>

        {/* Success message */}
        {success && (
          <p className="text-green-500 text-sm font-semibold mb-4">{success}</p>
        )}

        {/* Create event button */}
        <button
          type="button"
          onClick={handleCreateEvent}
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full"
        >
          {translations[language].registerevent}
        </button>
      </div>

      {/* Invite user popup */}
      {isInvitedUserPopUpOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <InviteUserList
            users={allUsers}
            invitedUsers={invitedUsers}
            toggleInvite={toggleInvite}
            onClose={() => setIsInvitedUserPopUpOpen(false)}
            buttonText="Invite Users"
          />
        </div>
      )}

      {/* Tag pop up list*/}
      {isTagsPopUpOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <TagPopUpList
            tags={tags}
            selectedTags={selectedTags}
            toggleTag={toggleTag}
            onClose={() => setIsTagsPopUpOpen(false)}
          />
        </div>
      )}
    </div>
  );
};

export default CreateEvent;
