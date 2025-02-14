"use client";
import { useEffect, useState } from "react";
import { collection, onSnapshot, doc, getDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { formatFirestoreTimestamp } from "../utilities/timeUtilities";

// Custom event interface
interface Event {
  id: string;
  title: string;
  type: string;
  description: string;
  date: string;
  time: string;
  location: string;
  owner: string;
  ownerName: string;
  ownerEmail: string;
}

const useEvents = () => {
  // State variables
  const [allEvents, setAllEvents] = useState<Event[]>([]);

  /**
   * Fetches all events from the Firestore database and updates the state.
   */
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "events"), async (snapshot) => {
      const events = await Promise.all(
        snapshot.docs.map(async (document) => {
          const eventData = document.data(); 

          const {
            title = "Unknown",
            type = "Unknown",
            description = "No description",
            location = "Unknown",
            owner = "Unknown",
          } = eventData;

          const timestamp = eventData.date;
          const { date, time } = timestamp
            ? formatFirestoreTimestamp(timestamp)
            : { date: "Unknown", time: "Unknown" };

          const ownerRef = doc(db, "users", owner);
          const ownerSnap = await getDoc(ownerRef);
          const ownerName = ownerSnap.exists() ? ownerSnap.data().name : "Unknown";
          const ownerEmail = ownerSnap.exists() ? ownerSnap.data().email : "Unknown";

          return {
            id: document.id, 
            title,
            type,
            description,
            location,
            owner,
            date,
            time,
            ownerName,
            ownerEmail,
          };
        })
      );

      setAllEvents(events);
    });

    return () => unsubscribe();
  }, []);

  return { allEvents };
};

export default useEvents;
