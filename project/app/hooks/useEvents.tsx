"use client";
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  doc,
  getDoc,
  DocumentReference,
  updateDoc,
  arrayRemove,
  deleteDoc,
  arrayUnion,
  addDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { formatFirestoreTimestamp } from "../utilities/timeUtilities";
import useAuth from "./useAuth";
import { Event } from "../types/event";

/**
 * Custom hook to manage events.
 * @returns An object with all the event management methods and state variables.
 */
const useEvents = () => {
  // State variables
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [registeredEvents, setRegisteredEvents] = useState<Event[]>([]);
  const [arrangedEvents, setArrangedEvents] = useState<Event[]>([]);
  const [eventLoading, setEventLoading] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const { user } = useAuth();

  /**
   * Fetches all events from the Firestore database and updates the state.
   */
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "events"),
      async (snapshot) => {
        setEventLoading(true);
        const events = await Promise.all(
          snapshot.docs.map(async (document) => {
            const eventData = document.data();

            const {
              title = "Unknown",
              type = "Unknown",
              description = "No description",
              location = "Unknown",
              owner = "Unknown",
              isExclusive = false,
              invitedUsers = [],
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
              participants: eventData.participants || [],
              isExclusive,
              invitedUsers,
            };
          })
        );

        const filteredEvents = events.filter((event) => {
          const invitedUserIds =
            event.invitedUsers?.map((ref: { id: any }) => ref.id) || [];

          if (event.owner === user?.uid) return false;
          if (user?.isAdmin || user?.isSuperAdmin) return true;
          if (!event.isExclusive) return true;

          const isInvited = invitedUserIds.includes(user?.uid);

          return isInvited;
        });

        setAllEvents(filteredEvents);
        setEventLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  /**
   * Fetches all events that the current user has registered for and updates the state.
   */
  useEffect(() => {
    if (!user || !user.uid) return;
    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      async (userDoc) => {
        setEventLoading(true);
        const userData = userDoc.data();
        const registeredEventIds = userData?.registeredEvents || [];
        const events = await Promise.all(
          registeredEventIds.map(
            async (eventRef: DocumentReference<any, any>) => {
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
                  isExclusive = false,
                  invitedUsers = [],
                } = eventData;
                const { date: eventDate, time: eventTime } = date
                  ? formatFirestoreTimestamp(date)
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
                  participants: eventData.participants || [],
                  isExclusive,
                  invitedUsers,
                };
              }
              return null;
            }
          )
        );
        const filteredEvents = events.filter((event) => event !== null);
        setRegisteredEvents(filteredEvents);
        setEventLoading(false);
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
        setEventLoading(true);
        const userData = userDoc.data();
        const arrangedEventsIds = userData?.arrangedEvents || [];
        const events = await Promise.all(
          arrangedEventsIds.map(
            async (eventRef: DocumentReference<any, any>) => {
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
                  isExclusive = false,
                  invitedUsers = [],
                } = eventData;
                const { date: eventDate, time: eventTime } = date
                  ? formatFirestoreTimestamp(date)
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
                  participants: eventData.participants || [],
                  isExclusive,
                  invitedUsers,
                };
              }
              return null;
            }
          )
        );
        const filteredEvents = events.filter((event) => event !== null);
        setArrangedEvents(filteredEvents);
        setEventLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user, db]);

  /**
   * Method to register for an event.
   * @param eventId  The ID of the event to register for.
   * @returns      An object with a success flag and a message.
   */
  const register = async (eventId: string) => {
    setEventLoading(true);
    if (!user || !user.uid) {
      return { success: false, message: "User is not logged in" };
    }
    try {
      const eventDocRef = doc(db, "events", eventId);
      const eventDocSnap = await getDoc(eventDocRef);
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);
      if (!eventDocSnap.exists()) {
        return { success: false, message: "Event does not exist" };
      }
      if (!userDocSnap.exists()) {
        return { success: false, message: "User does not exist" };
      }
      const userData = userDocSnap.data();
      const registeredEventIds = userData?.registeredEvents || [];
      const isRegistered = registeredEventIds.some(
        (eventRef: { id: string }) => eventRef.id === eventId
      );
     
      if (isRegistered) {
        return {
          success: false,
          message: "User is already registered for this event",
        };
      }
      const eventData = eventDocSnap.data();
      const isExclusive = eventData.isExclusive || false;
      const invitedUsers = eventData.invitedUsers || [];
      // checks if user is not invited to event
      if (isExclusive && !invitedUsers.includes(user.uid)) {
        return {
          success: false,
          message: "You are not invited to this exclusive event",
        };
      }


      await updateDoc(userDocRef, {
        registeredEvents: arrayUnion(eventDocRef),
      });
      await updateDoc(eventDocRef, {
        participants: arrayUnion(userDocRef),
      });
      return { success: true, message: "Successfully registered" };
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setEventLoading(false);
    }
  };

  /**
   * Method to unregister from an event.
   * @param eventId The ID of the event to unregister from.
   * @returns    An object with a success flag and a message.
   */
  const unregister = async (eventId: string) => {
    setEventLoading(true);
    if (!user || !user.uid) {
      return { success: false, message: "User is not logged in" };
    }
    try {
      const eventDocRef = doc(db, "events", eventId);
      const eventDocSnap = await getDoc(eventDocRef);
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);
      if (!eventDocSnap.exists()) {
        return { success: false, message: "Event does not exist" };
      }
      if (!userDocSnap.exists()) {
        return { success: false, message: "User does not exist" };
      }
      const userData = userDocSnap.data();
      const registeredEventIds = userData?.registeredEvents || [];
      const isRegistered = registeredEventIds.some(
        (eventRef: { id: string }) => eventRef.id === eventId
      );
      if (!isRegistered) {
        return {
          success: false,
          message: "User is not registered for this event",
        };
      }
      await updateDoc(userDocRef, {
        registeredEvents: arrayRemove(eventDocRef),
      });
      await updateDoc(eventDocRef, {
        participants: arrayRemove(userDocRef),
      });
      return { success: true, message: "Successfully unregistered" };
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setEventLoading(false);
    }
  };

  /**
   * Method to create an event.
   * @param date the date of the event
   * @param description the description of the event
   * @param location the location of the event
   * @param owner the owner of the event
   * @param title the title of the event
   * @param type the type of the event
   * @param invitedUsers list of IDs of users invited
   * @param isExclusive wheter a event is exclusive
   * @returns An object with a success flag and a message.
   */
  const createEvent = async (
    date: Date,
    description: string,
    location: string,
    title: string,
    type: string,
    isExclusive: boolean,
    invitedUsers: string[],
    declinedUsers: string[]
  ) => {
    setEventLoading(true);
    if (!user || !user.uid) {
      return { success: false, message: "User is not logged in" };
    }

    try {
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        return { success: false, message: "User does not exist" };
      }

      const eventDocRef = await addDoc(collection(db, "events"), {
        title,
        type,
        description,
        date,
        participants: [],
        location,
        owner: user.uid,
        isExclusive,
        invitedUsers,
        declinedUsers: declinedUsers || [],
      });
  
      const eventId = eventDocRef.id;
      await updateDoc(userDocRef, {
        arrangedEvents: arrayUnion(eventDocRef),
      });
      if (isExclusive) {
        await Promise.all(
          invitedUsers.map(async (invitedUserId) => {
            const invitedUserRef = doc(db, "users", invitedUserId);
            await updateDoc(invitedUserRef, {
              invitedEvents: arrayUnion(doc(db, "events", eventId)),
            });
          })
        );
      }
  
      return { success: true, id: eventId, message: "Successfully created event" };
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setEventLoading(false);
    }
  };

  /** 
 * Method for updating (editing) an event in Firestore.
 * Ensures the user is authenticated and is the owner of the event before updating.
 * 
 * @param eventId - The ID of the event to update.
 * @param updatedData - An object containing the fields to be updated.
 * @returns An object indicating success or failure with a message.
 */

  
// const updateEvent = async (
//   eventId: string,
//   updatedData: Partial<Event> // Only the fields that should be updated
//   ) => {
//   setEventLoading(true);
//   // Ensure the user is logged in before proceeding
//   if (!user || !user.uid) {
//     return { success: false, message: "User is not logged in" };
//   }
//   try {
//     const eventRef = doc(db, "events", eventId);
//     const eventSnap = await getDoc(eventRef);
//     // Check if the event exists in Firestore
//     if (!eventSnap.exists()) {
//       return { success: false, message: "Event does not exist" };
//     }
//     const eventData = eventSnap.data();
    
//     // Verify that the logged-in user is the owner of the event
//     if (eventData.owner !== user.uid) {
//       return { success: false, message: "You are not the owner of this event" };
//     }
//     // Update the event with the provided data
//     await updateDoc(eventRef, updatedData);
//     return { success: true, message: "Event updated successfully" };

//   } catch (error: any) {
//     // Return an error message if something goes wrong
//     return { success: false, message: error.message };
//   } finally {
//     // Reset loading state after the operation completes
//     setEventLoading(false);
//   }
// };

const updateEvent = async (
  eventId: string,
  updatedData: Partial<Event>
) => {
  setEventLoading(true);
  if (!user || !user.uid) {
    return { success: false, message: "User is not logged in" };
  }

  try {
    const eventRef = doc(db, "events", eventId);
    const eventSnap = await getDoc(eventRef);

    if (!eventSnap.exists()) {
      return { success: false, message: "Event does not exist" };
    }

    const eventData = eventSnap.data();

    if (eventData.owner !== user.uid) {
      return { success: false, message: "You are not the owner of this event" };
    }

    const updatePayload: Partial<Event> = { ...updatedData };

    if ("isExclusive" in updatedData) {
      updatePayload.isExclusive = updatedData.isExclusive;
    }

    if ("invitedUsers" in updatedData) {
      console.log("Before processing invitedUsers:", updatedData.invitedUsers, eventData.invitedUsers);

      // ✅ Ensure both variables are always arrays
      const newInvitedUsers: string[] = Array.isArray(updatedData.invitedUsers) ? updatedData.invitedUsers : [];
      const currentInvitedUsers: string[] = Array.isArray(eventData.invitedUsers) ? eventData.invitedUsers : [];

      console.log("Processed invitedUsers:", { newInvitedUsers, currentInvitedUsers });

      // ✅ Find users who were removed
      const removedUsers = currentInvitedUsers.filter((userId) => newInvitedUsers && !newInvitedUsers.includes(userId));

      console.log("Removed Users:", removedUsers);

      updatePayload.invitedUsers = newInvitedUsers;

      // ✅ Remove event reference from users who were uninvited
      await Promise.all(
        removedUsers.map(async (userId) => {
          console.log(`Removing event reference for user: ${userId}`);
          const userRef = doc(db, "users", userId);
          await updateDoc(userRef, {
            invitedEvents: arrayRemove(eventRef),
          });
        })
      );

      // ✅ Add event reference for newly invited users
      await Promise.all(
        newInvitedUsers.map(async (userId) => {
          console.log(`Adding event reference for user: ${userId}`);
          const userRef = doc(db, "users", userId);
          await updateDoc(userRef, {
            invitedEvents: arrayUnion(eventRef),
          });
        })
      );
    }

    await updateDoc(eventRef, updatePayload);

    return { success: true, message: "Event updated successfully" };
  } catch (error: any) {
    console.error("Error updating event:", error);
    return { success: false, message: error.message };
  } finally {
    setEventLoading(false);
  }
};





/**
   * Method to fetch an event by its ID.
   * @param eventId The ID of the event to fetch.
   * @returns     An object with the event data.
   */
  const fetchEvent = async (eventId: string) => {
    setEventLoading(true);
    try {
      if (!eventId) return { success: false, message: "No event ID provided" };

      const eventRef = doc(db, "events", eventId);
      const eventSnap = await getDoc(eventRef);

      if (!eventSnap.exists()) {
        return { success: false, message: "Event not found" };
      }

      const eventData = eventSnap.data();

      const { date, time } = eventData.date
        ? formatFirestoreTimestamp(eventData.date)
        : { date: "Unknown", time: "Unknown" };

      setEvent({
        id: eventSnap.id,
        title: eventData.title,
        type: eventData.type,
        description: eventData.description,
        location: eventData.location,
        owner: eventData.owner,
        date,
        time,
        ownerName: "Unknown",
        ownerEmail: "Unknown",
        participants: eventData.participants || [],
        isExclusive: eventData.isExclusive || false,
        invitedUsers: eventData.invitedUsers || [],
      });

      if (eventData.owner) {
        const ownerRef = doc(db, "users", eventData.owner);
        const ownerSnap = await getDoc(ownerRef);
        if (ownerSnap.exists()) {
          setEvent((prevEvent) => ({
            ...prevEvent!,
            ownerName: ownerSnap.data().name,
            ownerEmail: ownerSnap.data().email,
          }));
        }
      }

      return { success: true, message: "Event fetched successfully" };
    } catch (error) {
      return { success: false, message: "Failed to fetch event" };
    } finally {
      setEventLoading(false);
    }
  };

  /**
   * Method to delete an event by its ID.
   * @param eventId The ID of the event to delete.
   * @returns    An object with a success flag and a message.
   */
  const deleteEvent = async (eventId: string) => {
    setEventLoading(true);
    try {
      if (!eventId) return { success: false, message: "No event ID provided" };
      const eventRef = doc(db, "events", eventId);
      const eventSnap = await getDoc(eventRef);
      if (!eventSnap.exists()) {
        return { success: false, message: "Event not found" };
      }
      await deleteDoc(eventRef);
      return { success: true, message: "Event deleted successfully" };
    } catch (error) {
      return { success: false, message: "Failed to delete event" };
    } finally {
      setEventLoading(false);
    }
  };

  
/**
 * 
 * @param eventId id of event
 * @returns array of the names (string) of all registered users of the event given
 */
const fetchRegisteredNames = async (eventId: string) => {
  try {
    setEventLoading(true);
    if (!eventId) return { success: false, message: "No event ID provided" };

    const eventRef = doc(db, "events", eventId);
    const eventSnap = await getDoc(eventRef);

    if (!eventSnap.exists()) {
      return { success: false, message: "Event not found" };
    }

    const eventData = eventSnap.data();
    const participants = eventData?.participants || [];

    // Check if participants is an array
    if (!Array.isArray(participants)) {
      return { success: false, message: "Participants data is not an array" };
    }

    // Fetch user names for each participant (either user ID or document path)
    const registeredNamesPromises = participants.map(async (participant) => {
      let userRef;

      // If participant is a string (userId), create a document reference
      if (typeof participant === "string") {
        // Check if the string is a valid document path (e.g., /users/userId)
        if (participant.startsWith("/users/")) {
          // If it is a document path, use it to create a reference
          userRef = doc(db, participant); // Create reference from path
        } else {
          // If it's just a user ID (without a path), assume it's the user ID
          userRef = doc(db, "users", participant); // Create reference from user ID
        }
      } else if (participant instanceof DocumentReference) {
        // If it's already a DocumentReference, use it directly
        userRef = participant;
      } else {
        return "Unknown"; // If it's neither, return "Unknown"
      }

      const userSnap = await getDoc(userRef); // Fetch the user document

      if (userSnap.exists()) {
        return userSnap.data()?.name || "Unknown"; // Return the user's name or "Unknown"
      }

      return "Unknown"; // If user not found, return "Unknown"
    });

    const registeredNames = await Promise.all(registeredNamesPromises); // Wait for all promises to resolve

    return { success: true, registeredNames };
  } catch (error) {
    console.error("Error fetching registered users:", error);
    return { success: false, message: "Failed to fetch registered users" };
  } finally {
    setEventLoading(false);
  }
};

  
  


  return {
    allEvents,
    registeredEvents,
    arrangedEvents,
    eventLoading,
    event,
    register,
    unregister,
    createEvent,
    fetchEvent,
    deleteEvent,
    updateEvent,
    fetchRegisteredNames
  };
};
export default useEvents;
