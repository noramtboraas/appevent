"use client";

import { useState } from "react";
import Header from "../components/header";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";
import { AlertTriangle } from "lucide-react";

interface FormErrors {
  title: string;
  description: string;
  type: string;
  customType: string;
  date: string;
  location: string;
  customLocation: string;
}

const CreateEvent: React.FC = () => {
  const { user } = useAuth();
  const router = useRouter();

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [customType, setCustomType] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [customLocation, setCustomLocation] = useState("");

  
  /**
   * Field specific errors so that the user knows what type of fields are missing when they want to create an event
   */
  const [errors, setErrors] = useState<FormErrors>({
    title: "",
    description: "",
    type: "",
    customType: "",
    date: "",
    location: "",
    customLocation: "",
  });

  // Success message
  const [success, setSuccess] = useState("");

  // Event type & location options for our pre-defined labels. These can easily be updated. The other option is important to keep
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
   * Validate all fields at once; if no errors, simulate event creation.
   */
  const handleCreate = () => {
    const newErrors: FormErrors = {
      title: "",
      description: "",
      type: "",
      customType: "",
      date: "",
      location: "",
      customLocation: "",
    };

    // Validate Title
    if (!title.trim()) {
      newErrors.title = "Title is required";
    }

    // Validate Description
    if (!description.trim()) {
      newErrors.description = "Description is required";
    }

    // Validate Type
    if (!type) {
      newErrors.type = "Event type is required";
    } else if (type === "Other" && !customType.trim()) {
      newErrors.customType = "Custom event type is required";
    }

    // Validate Date
    if (!date) {
      newErrors.date = "Date is required";
    }

    // Validate Location
    if (!location) {
      newErrors.location = "Location is required";
    } else if (location === "Other" && !customLocation.trim()) {
      newErrors.customLocation = "Custom location is required";
    }

    setErrors(newErrors);

    // If there's at least one error message, stop here
    if (Object.values(newErrors).some((errMsg) => errMsg)) return;

    // No errors: build the event object
    const finalType = type === "Other" ? customType : type;
    const finalLocation = location === "Other" ? customLocation : location;
    const newEvent = {
      title,
      description,
      type: finalType,
      date: new Date(date),
      location: finalLocation,
      owner: user ? user.email : "Unknown",
    };

    console.log("Event Created:", newEvent);

    // Display success message, reset the form
    setSuccess("Event created successfully!");
    setTitle("");
    setDescription("");
    setType("");
    setCustomType("");
    setDate("");
    setLocation("");
    setCustomLocation("");
    setErrors({
      title: "",
      description: "",
      type: "",
      customType: "",
      date: "",
      location: "",
      customLocation: "",
    });
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div className="w-full max-w-3xl p-8 bg-white shadow-2xl rounded-3xl transition-transform duration-300">
        <h1 className="text-4xl font-semibold text-blue-600 mb-6 text-center">
          Create Event
        </h1>

        {/* TITLE */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Title</label>
          <div className="relative">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (!title.trim()) {
                  setErrors((prev) => ({ ...prev, title: "Title is required" }));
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

        {/* DESCRIPTION */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Description</label>
          <div className="relative">
            <textarea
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
              onFocus={() => setErrors((prev) => ({ ...prev, description: "" }))}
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

        {/* EVENT TYPE */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Event Type</label>
          <div className="relative">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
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
                Select Event Type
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
          {errors.type && <p className="text-red-500 text-sm mt-1">{errors.type}</p>}
        </div>

        {/* CUSTOM EVENT TYPE (if "Other") */}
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
                onFocus={() => setErrors((prev) => ({ ...prev, customType: "" }))}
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

        {/* DATE */}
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
          {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
        </div>

        {/* LOCATION */}
        <div className="mb-4 relative">
          <label className="block text-gray-700">Location</label>
          <div className="relative">
            <select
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
              onFocus={() => setErrors((prev) => ({ ...prev, location: "" }))}
              className={`w-full p-2 border-2 rounded-lg text-gray-700 focus:outline-none focus:ring-2 ${
                errors.location
                  ? "border-red-300 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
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

        {/* CUSTOM LOCATION (if "Other") */}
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
                onFocus={() => setErrors((prev) => ({ ...prev, customLocation: "" }))}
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
              <p className="text-red-500 text-sm mt-1">{errors.customLocation}</p>
            )}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <p className="text-green-500 text-sm font-semibold mb-4">{success}</p>
        )}

        {/* SUBMIT BUTTON */}
        <button
          type="button"
          onClick={handleCreate}
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 w-full"
        >
          Register Event
        </button>
      </div>
    </div>
  );
};

export default CreateEvent;