"use client";
import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { getDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebase";
import { Event } from "../../types/event";
import Header from "../../components/header";
import useEvents from "../../hooks/useEvents";
import { AlertTriangle } from "lucide-react";
import {
  convertFirestoreTimestamp,
  formatFirestoreTimestamp,
} from "../../utilities/timeUtilities";
import { FormErrors } from "../../types/formErrors";
import { CustomUser } from "../../types/customUser";
import InviteUserList from "../../components/inviteUserList";
import { collection, getDocs, arrayRemove, arrayUnion } from "firebase/firestore";

const EditEventPage: React.FC = () => {
  const router = useRouter();
  const { eventid } = useParams();
  const [eventData, setEventData] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const { updateEvent } = useEvents();

  useEffect(() => {
    if (!eventid) return;

    const fetchEvent = async () => {
      try {
        const eventRef = doc(db, "events", eventid as string);
        const eventSnap = await getDoc(eventRef);
    
        if (eventSnap.exists()) {
          const eventData = eventSnap.data() as Event;
          const formatted = formatFirestoreTimestamp(eventData.date);
    
          setEventData({
            ...eventData,
            date: formatted.date,
            time: formatted.time,
          });
    
          setTitle(eventData.title || "");
          setDescription(eventData.description || "");
          setType(eventData.type || "");
          setDate(formatted.date || "");
          setTime(formatted.time || "");
          setLocation(eventData.location || "");
          setIsExclusive(eventData.isExclusive || false);
    
          // Konverter bruker-IDer til CustomUser-objekter
          const invitedUserObjects = users.filter(user => eventData.invitedUsers?.includes(user.uid));
          setInvitedUsers(invitedUserObjects);
        } else {
          alert("Event not found!");
          router.push("/my_events");
        }
      } catch (error) {
        console.error("Error fetching event:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchEvent();
  }, [eventid]); // Runs when eventid changes

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [customType, setCustomType] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [success, setSuccess] = useState("");
  const [location, setLocation] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [isExclusive, setIsExclusive] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [users, setUsers] = useState<CustomUser[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<CustomUser[]>([]);

  const [errors, setErrors] = useState<FormErrors>({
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

  const fetchUsers = async () => {
    try {
      const usersCollection = collection(db, "users");
      const snapshot = await getDocs(usersCollection);
  
      const userList: CustomUser[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          uid: doc.id,
          name: data.name ?? "Unknown",
        } as CustomUser;
      });
  
      setUsers(userList);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  /**
   * Toggles the invite status of a user.
   * @param {string} userId - The user id.
   */
  const toggleInvite = (userId: string) => {
    setInvitedUsers((prev) => {
      const alreadyInvited = prev.some((u) => u.uid === userId);
      return alreadyInvited
        ? prev.filter((u) => u.uid !== userId)
        : [...prev, users.find((u) => u.uid === userId)!];
    });
  };

  const handleUpdate = async () => {
    if (!eventData) return;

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
      newErrors.invitedUsers = "At least one user must be invited for exclusive events";
      setErrors(newErrors);
    }

    if (!title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!type) {
      newErrors.type = "Event type is required";
    } else if (type === "Other" && !customType.trim()) {
      newErrors.customType = "Custom event type is required";
    }

    if (!date) {
      newErrors.date = "Date is required";
    }

    if (!time) {
      newErrors.time = "Time is required";
    }

    if (!location) {
      newErrors.location = "Location is required";
    } else if (location === "Other" && !customLocation.trim()) {
      newErrors.customLocation = "Custom location is required";
    }

    if (Object.values(newErrors).some((errMsg) => errMsg)) return;

    const timestamp = convertFirestoreTimestamp(date, time);
    if (timestamp < new Date()) {
      setErrors((prev) => ({
        ...prev,
        date: "Date and time must be in the future",
        time: "Date and time must be in the future",
      }));
      return;
    }

    const finalType = type === "Other" ? customType : type;
    const finalLocation = location === "Other" ? customLocation : location;
    const newInvitedUserIds = invitedUsers.map(user => user.uid);
    const currentInvitedUserIds = eventData.invitedUsers || [];

    const removedUsers = currentInvitedUserIds.filter(uid => !newInvitedUserIds.includes(uid));

    await Promise.all(
      removedUsers.map(async (userId) => {
        const userRef = doc(db, "users", userId);
        await updateDoc(userRef, {
          invitedEvents: arrayRemove(doc(db, "events", eventid as string)),
        });
      })
    );

    await Promise.all(
      newInvitedUserIds.map(async (userId) => {
        const userRef = doc(db, "users", userId);
        await updateDoc(userRef, {
          invitedEvents: arrayUnion(doc(db, "events", eventid as string)),
        });
      })
    );

    const response = await updateEvent(eventid as string, {
      date: timestamp,
      description,
      location: finalLocation,
      title,
      type: finalType,
      isExclusive,
      invitedUsers: newInvitedUserIds,
    });

    if (response.success) {
      setSuccess("Event updated successfully!");
    } else {
      alert("Failed to update event: " + response.message);
    }
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div className="w-full max-w-3xl p-8 bg-white shadow-2xl rounded-3xl mt-11">

        <h1 className="text-4xl font-semibold text-blue-600 mb-6 text-center">
          Edit Event
        </h1>

        {/* Title input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Title</label>
          <div className="relative">
            <input
              type="text"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (!title.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    title: "Title is required",
                  }));
                }
              }}
              onFocus={() => setErrors((prev) => ({ ...prev, title: "" }))}
              placeholder="Enter event title"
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
          <label className="block text-gray-700">Description</label>
          <div className="relative">
            <textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => {
                if (!description.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    description: "Description is required",
                  }));
                }
              }}
              onFocus={() =>
                setErrors((prev) => ({ ...prev, description: "" }))
              }
              placeholder="Enter event description"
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
          <label className="block text-gray-700">Event Type</label>
          <div className="block text-gray-700">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.type
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              onBlur={() => {
                if (!type) {
                  setErrors((prev) => ({
                    ...prev,
                    type: "Event type is required",
                  }));
                } else if (type === "Other" && !customType.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    customType: "Custom event type is required",
                  }));
                }
              }}
            >
              <option value="" disabled>
                Select Event Type
              </option>
              {eventTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom type */}
        {type === "Other" && (
          <div className="mb-4 relative">
            <label className="block text-gray-700">Custom Event Type</label>
            <div className="relative">
              <input
                type="text"
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                onBlur={() => {
                  if (!customType.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      customType: "Custom event type is required",
                    }));
                  }
                }}
                onFocus={() =>
                  setErrors((prev) => ({ ...prev, customType: "" }))
                }
                placeholder="Enter your custom event type"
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
            />
            Private Event
          </label>
        </div>

        {/* Invite friends button */}
        {isExclusive && (
          <button
            type="button"
            className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full mb-4"
            onClick={() => {
              fetchUsers();
              setShowPopup(true);
            }}
          >
            Invite friends
          </button>
        )}

        {/* Date input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Date</label>
          <div className="relative">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              onBlur={() => {
                if (!date) {
                  setErrors((prev) => ({ ...prev, date: "Date is required" }));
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
          </div>
        </div>

        {/* Time input */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Time</label>
          <div>
            <input
              type="time"
              name="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              onBlur={() => {
                if (!time) {
                  setErrors((prev) => ({ ...prev, time: "Time is required" }));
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
          <label className="block text-gray-700">Location</label>
          <div className="block text-gray-700">
            <select
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.type
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onBlur={() => {
                if (!location) {
                  setErrors((prev) => ({
                    ...prev,
                    location: "Location is required",
                  }));
                } else if (location === "Other" && !customLocation.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    customLocation: "Custom location is required",
                  }));
                }
              }}

            >
              <option value="" disabled>
                Select Event Location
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

        {/* Custom location */}
        {location === "Other" && (
          <div className="mb-4 relative">
            <label className="block text-gray-700">Custom Location</label>
            <div className="relative">
              <input
                type="text"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                onBlur={() => {
                  if (!customLocation.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      customLocation: "Custom location is required",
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

         {/* Success message */}
         {success && (
          <p className="text-green-500 text-sm font-semibold mb-4">{success}</p>
        )}

        <button
          onClick={handleUpdate}
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full"
        >
          Save Changes
        </button>
      </div>

      {/* Invite user popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <InviteUserList users={users} invitedUsers={invitedUsers} toggleInvite={toggleInvite} onClose={() => setShowPopup(false)} />
            </div>
      )}
    </div>
  );
};

export default EditEventPage;