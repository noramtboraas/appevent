"use client";

import { useState } from "react";
import Header from "../components/header";
import { useRouter } from "next/navigation";
import useAuth from "../hooks/useAuth";

const CreateEvent = () => {
  const { user } = useAuth();
  const router = useRouter();

  // Form state variables
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [customLocation, setCustomLocation] = useState("");

  // Feedback state
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Pre-defined options
  const eventTypeOptions = ["Conference", "Workshop", "Concert", "Club Party"];
  const locationOptions = [
    "Trondheim",
    "Oslo",
    "Bergen",
    "Stavanger",
    "Fredrikstad",
    "Tromsø",
  ];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate that all fields are filled
    if (!title || !description || !type || !date || !location) {
      setError("Please fill in all fields.");
      setSuccess("");
      return;
    }


    // Need to add "Other" to locationOptions if user should be able to add custom location
    // If location is "Other", ensure a custom location is provided.
    const finalLocation = location === "Other" ? customLocation : location;
    if (location === "Other" && !customLocation) {
      setError("Please specify your custom location.");
      setSuccess("");
      return;
    }

    // Build the event object (owner is taken from the current user)
    const newEvent = {
      title,
      description,
      type,
      date: new Date(date),
      location: finalLocation,
      owner: user ? user.email : "Unknown",
    };

    // Simulate event registration (replace this with your API call logic)
    console.log("Event Created:", newEvent);

    // Display success message
    setSuccess("Event created successfully!");
    setError("");

    // Optionally reset the form
    setTitle("");
    setDescription("");
    setType("");
    setDate("");
    setLocation("");
    setCustomLocation("");
  };

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 p-8">
      <Header />
      <div className="w-full max-w-3xl p-10 bg-white shadow-2xl rounded-3xl text-center hover:scale-105 transition-transform duration-300">
        <h1 className="text-4xl font-semibold text-blue-600">Create Event</h1>
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <input
              type="text"
              placeholder="Event Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
          </div>
          <div>
            <textarea
              placeholder="Event Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              rows={4}
            />
          </div>
          <div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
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
          <div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
          </div>
          <div>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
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
          </div>
          {location === "Other" && (
            <div>
              <input
                type="text"
                placeholder="Custom Location"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>
          )}

          {error && <p className="text-red-500">{error}</p>}
          {success && <p className="text-green-500">{success}</p>}

          <button
            type="submit"
            className="bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 w-full"
          >
            Register Event
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;