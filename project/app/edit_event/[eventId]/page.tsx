"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "../../components/navbar";
import useEvents from "../../hooks/useEvents";
import { AlertTriangle } from "lucide-react";
import { convertFirestoreTimestamp } from "../../utilities/timeUtilities";
import { FormErrors } from "../../types/formErrors";
import { CustomUser } from "../../types/customUser";
import InviteUserList from "../../components/invitePopupUserList";
import useAuth from "../../hooks/useAuth";
import { useRouter } from "next/navigation";
import TagPopUpList from "../../components/tagPopUpList";

const EditEventPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const router = useRouter();
  const {
    fetchEvent,
    updateEvent,
    fetchRegisteredUsers,
    fetchInvitedUsers,
    fetchDeclinedUsers,
  } = useEvents();
  const { allUsers, user, userLoading } = useAuth();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push("/login");
    }
  }, [user, userLoading, router]);

  const [title, setTitle] = useState("");
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [participants, setParticipants] = useState<CustomUser[]>([]);
  const [isExclusive, setIsExclusive] = useState(false);
  const [invitedUsers, setInvitedUsers] = useState<CustomUser[]>([]);
  const [declinedUsers, setDeclinedUsers] = useState<CustomUser[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isTagsPopUpOpen, setIsTagsPopUpOpen] = useState(false);

  useEffect(() => {
    const fetchAndSetEvent = async () => {
      if (!eventId) return;

      const result = await fetchEvent(eventId);
      if (result.success && result.event) {
        const fetchedEvent = result.event;

        setTitle(fetchedEvent.title);
        setType(fetchedEvent.type);
        setDescription(fetchedEvent.description ?? "");
        setDate(fetchedEvent.date);
        setTime(fetchedEvent.time);
        setLocation(fetchedEvent.location);
        setSelectedTags(fetchedEvent.tags ?? []);

        // console.log(fetchEvent.tags);

        const fetchedParticipants = await fetchRegisteredUsers(eventId);
        const fetchedInvitedUsers = await fetchInvitedUsers(eventId);
        const fetchedDeclinedUsers = await fetchDeclinedUsers(eventId);
        setParticipants(fetchedParticipants);
        setInvitedUsers(fetchedInvitedUsers);
        setDeclinedUsers(fetchedDeclinedUsers);

        setIsExclusive(fetchedEvent.isExclusive ?? false);
      }
    };

    fetchAndSetEvent();
  }, [eventId]);

  const [customLocation, setCustomLocation] = useState("");
  const [customType, setCustomType] = useState("");

  const [isPopUpOpen, setIsPopupOpen] = useState(false);
  const [success, setSuccess] = useState("");

  const [users, setUsers] = useState<CustomUser[]>([]);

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

  useEffect(() => {
    if (!isExclusive) {
      setInvitedUsers([]);
    }
  }, [isExclusive]);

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

  const handleUpdateEvent = async () => {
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
        "At least one user must be invited for exclusive events";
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

    console.log("Old participants", participants);

    let newParticipants = participants;
    let removedParticipants = participants;

    // Filter out the users that are not invited if the event is exclusive
    if (isExclusive) { 
      newParticipants = participants.filter((participant) =>
        invitedUsers.includes(participant)
      );

      removedParticipants = participants.filter(
        (participant) => !invitedUsers.includes(participant)
      );
    }

    const response = await updateEvent(
      eventId,
      title,
      finalType,
      description,
      timestamp,
      finalLocation,
      isExclusive,
      invitedUsers.map((user) => user.uid),
      newParticipants.map((user) => user.uid),
      removedParticipants.map((user) => user.uid),
      selectedTags
    );

    if (response.success) {
      setSuccess("Event updated successfully");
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
      alert("Failed to update event");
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
          <>
            <button
              type="button"
              data-testid="invite-users-button"
              className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full mb-2"
              onClick={() => {
                setIsPopupOpen(true);
              }}
            >
              Invite friends
            </button>
            {errors.invitedUsers && (
              <p className="text-red-500 text-sm mt-1">{errors.invitedUsers}</p>
            )}
          </>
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
            Select tags
          </button>
        </div>

        {/* Success message */}
        {success && (
          <p className="text-green-500 text-sm font-semibold mb-4">{success}</p>
        )}

        <button
          onClick={handleUpdateEvent}
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700 w-full"
        >
          Save Changes
        </button>
      </div>

      {/* Invite user popup */}
      {isPopUpOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <InviteUserList
            users={allUsers}
            invitedUsers={invitedUsers}
            toggleInvite={toggleInvite}
            onClose={() => setIsPopupOpen(false)}
            buttonText={"Attendees"}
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

export default EditEventPage;
