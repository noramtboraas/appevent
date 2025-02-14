"use client";
import { useEffect, useState } from "react";
import { collection, onSnapshot, doc, getDoc, DocumentReference } from "firebase/firestore";
import { db } from "../config/firebase";
import { formatFirestoreTimestamp } from "../utilities/timeUtilities";
import useAuth from "./useAuth";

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
  const [registeredEvents, setRegisteredEvents] = useState<Event[]>([]);
  const [arrangedEvents, setArrangedEvents] = useState<Event[]>([]);

  const { user } = useAuth();

  /**
   * Fetches all events from the Firestore database and updates the state.
   */
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "events"),
      async (snapshot) => {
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
            const ownerName = ownerSnap.exists()
              ? ownerSnap.data().name
              : "Unknown";
            const ownerEmail = ownerSnap.exists()
              ? ownerSnap.data().email
              : "Unknown";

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
      }
    );

    return () => unsubscribe();
  }, []);

  /**
   * Fetches all events that the current user has registered for and updates the state.
   */
  useEffect(() => {
    if (!user || !user.uid) return; 
  
    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      async (userDoc) => {
        const userData = userDoc.data();
        const registeredEventIds = userData?.registeredEvents || []; 
  
        const events = await Promise.all(
          registeredEventIds.map(async (eventRef: DocumentReference<any, any>) => {
            const eventDoc = await getDoc(eventRef);
            if (eventDoc.exists()) {
              const eventData = eventDoc.data();
              const {
                title = "Unknown",
                type = "Unknown",
                description = "No description",
                location = "Unknown",
                owner = "Unknown",
                date = null,
              } = eventData;
  
              const { date: eventDate, time: eventTime } = date
                ? formatFirestoreTimestamp(date)
                : { date: "Unknown", time: "Unknown" };
  
              const ownerRef = doc(db, "users", owner);
              const ownerSnap = await getDoc(ownerRef);
              const ownerName = ownerSnap.exists() ? ownerSnap.data().name : "Unknown";
              const ownerEmail = ownerSnap.exists() ? ownerSnap.data().email : "Unknown";
  
              return {
                id: eventDoc.id,
                title,
                type,
                description,
                location,
                owner,
                date: eventDate,
                time: eventTime,
                ownerName,
                ownerEmail,
              };
            }
            return null; 
          })
        );
  
        const filteredEvents = events.filter((event) => event !== null);
        setRegisteredEvents(filteredEvents); 
      }
    );
  
    return () => unsubscribe(); 
  }, [user, db]); 

  /**
   * Fetches all events that the current user has created and updates the state.
   */
  useEffect(() => {
    if (!user || !user.uid) return; 
  
    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      async (userDoc) => {
        const userData = userDoc.data();
        const arrangedEventsIds = userData?.arrangedEvents || []; 
  
        const events = await Promise.all(
          arrangedEventsIds.map(async (eventRef: DocumentReference<any, any>) => {
            const eventDoc = await getDoc(eventRef);
            if (eventDoc.exists()) {
              const eventData = eventDoc.data();
              const {
                title = "Unknown",
                type = "Unknown",
                description = "No description",
                location = "Unknown",
                owner = "Unknown",
                date = null,
              } = eventData;
  
              const { date: eventDate, time: eventTime } = date
                ? formatFirestoreTimestamp(date)
                : { date: "Unknown", time: "Unknown" };
  
              const ownerRef = doc(db, "users", owner);
              const ownerSnap = await getDoc(ownerRef);
              const ownerName = ownerSnap.exists() ? ownerSnap.data().name : "Unknown";
              const ownerEmail = ownerSnap.exists() ? ownerSnap.data().email : "Unknown";
  
              return {
                id: eventDoc.id,
                title,
                type,
                description,
                location,
                owner,
                date: eventDate,
                time: eventTime,
                ownerName,
                ownerEmail,
              };
            }
            return null; 
          })
        );
  
        const filteredEvents = events.filter((event) => event !== null);
        setArrangedEvents(filteredEvents); 
      }
    );
  
    return () => unsubscribe(); 
  }, [user, db]); 

  return { allEvents, registeredEvents, arrangedEvents };
};

export default useEvents;
