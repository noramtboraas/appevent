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
  getDocs,
  where,
  query,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { formatFirestoreTimestamp } from "../utilities/timeUtilities";
import useAuth from "./useAuth";
import { Event } from "../types/event";
import { CustomUser } from "../types/customUser";

/**
 * Custom hook to manage events.
 * @returns An object with all the event management methods and state variables.
 */
const useEvents = () => {
  // State variables
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [registeredEvents, setRegisteredEvents] = useState<Event[]>([]);
  const [arrangedEvents, setArrangedEvents] = useState<Event[]>([]);
  const [invitedEvents, setInvitedEvents] = useState<Event[]>([]);
  const [preferedEvents, setPreferedEvents] = useState<Event[]>([]);
  const [eventLoading, setEventLoading] = useState(true);
  const { user } = useAuth();

  /**
   * Fetches all events from the Firestore database and updates the state and filters out uninvited events.
   */
  useEffect(() => {
    if (!user || !user.uid) return;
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
              declinedUsers = [],
              participants = [],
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
              invitedUsers: eventData.invitedUsers || [],
              declinedUsers: eventData.declinedUsers || [],
              participants: eventData.participants || [],
              isExclusive,
              comments: eventData.comments || [],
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
                  invitedUsers: eventData.invitedUsers || [],
                  declinedUsers: eventData.declinedUsers || [],
                  participants: eventData.participants || [],
                  isExclusive,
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
                  isExclusive,
                  invitedUsers: eventData.invitedUsers || [],
                  declinedUsers: eventData.declinedUsers || [],
                  participants: eventData.participants || [],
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
   * Fetches all events the current user has been invited to and updates the state.
   */
  useEffect(() => {
    if (!user || !user.uid) return;
    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      async (userDoc) => {
        setEventLoading(true);
        const userData = userDoc.data();
        const arrangedEventsIds = userData?.invitedEvents || [];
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
                  isExclusive,
                  invitedUsers: eventData.invitedUsers || [],
                  declinedUsers: eventData.declinedUsers || [],
                  participants: eventData.participants || [],
                };
              }
              return null;
            }
          )
        );
        const filteredEvents = events.filter((event) => event !== null);
        setInvitedEvents(filteredEvents);
        setEventLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user, db]);

  /**
   * Fetches all events that match the user's preferences and updates the state.
   */
  useEffect(() => {
    if (!user || !user.uid) return;

    const unsubscribe = onSnapshot(
      collection(db, "events"),
      async (snapshot) => {
        setEventLoading(true);

        // Fetch and process all events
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
              declinedUsers = [],
              participants = [],
              tags = [],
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
              invitedUsers: eventData.invitedUsers || [],
              declinedUsers: eventData.declinedUsers || [],
              participants: eventData.participants || [],
              isExclusive,
              comments: eventData.comments || [],
              tags,
            };
          })
        );

        const favoriteLocations = new Set(user.favoriteLocations || []);
        const selectedInterests = new Set(user.selectedInterests || []);

        const filteredEvents = events
          .map((event) => {
            const matchesLocation = favoriteLocations.has(event.location);
            const matchesInterests = event.tags.some((tag: string) =>
              selectedInterests.has(tag)
            );

            if (!matchesLocation && !matchesInterests) return null;

            if (event.owner === user.uid) return null;

            if (
              event.isExclusive &&
              !event.invitedUsers
                .map((invitedUser: { id: any }) => invitedUser.id)
                .includes(user.uid)
            ) {
              return null;
            }

            const preferenceScore =
              (matchesLocation ? 1 : 0) + (matchesInterests ? 1 : 0);

            return { ...event, preferenceScore };
          })
          .filter((event) => event !== null);

        const sortedEvents = filteredEvents.sort(
          (a, b) => b.preferenceScore - a.preferenceScore
        );

        setPreferedEvents(sortedEvents);
        setEventLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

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

      const invitedUserIds = invitedUsers.map(
        (invitedUser: { id: any }) => invitedUser.id
      );

      if (isExclusive && !invitedUserIds.includes(user.uid)) {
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

      const eventData = eventDocSnap.data();
      const isExclusive = eventData.isExclusive || false;
      const invitedUsers = eventData.invitedUsers || [];

      const invitedUserIds = invitedUsers.map(
        (invitedUser: { id: any }) => invitedUser.id
      );

      if (isExclusive && !invitedUserIds.includes(user.uid)) {
        return {
          success: false,
          message: "You are not invited to this exclusive event",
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
    tags: string[]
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

      const invitedUserRefs = invitedUsers.map(
        (userId) => doc(db, "users", userId) as DocumentReference
      );

      const eventDocRef = await addDoc(collection(db, "events"), {
        title,
        type,
        description,
        date,
        participants: [],
        location,
        owner: user.uid,
        isExclusive,
        invitedUsers: invitedUserRefs,
        declinedUsers: [],
        tags,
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

      return {
        success: true,
        id: eventId,
        message: "Successfully created event",
      };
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
  const updateEvent = async (
    eventId: string,
    title: string,
    type: string,
    description: string,
    date: Date,
    location: string,
    isExclusive: boolean,
    invitedUsers: string[],
    participants: string[],
    removedParticipants: string[],
    tags: string[]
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
        return {
          success: false,
          message: "You are not the owner of this event",
        };
      }

      // Remove the event from the registeredEvents and invitedEvents of the removed participants
      await Promise.all(
        removedParticipants.map(async (userID) => {
          const userRef = doc(db, "users", userID);
          await updateDoc(userRef, {
            registeredEvents: arrayRemove(eventRef),
            invitedEvents: arrayRemove(eventRef),
          });
        })
      );

      // Add the event to the registeredEvents and invitedEvents of the participants
      await Promise.all(
        participants.map(async (userID) => {
          const userRef = doc(db, "users", userID);
          await updateDoc(userRef, {
            registeredEvents: arrayUnion(eventRef),
            invitedEvents: arrayUnion(eventRef),
          });
        })
      );

      // Add the event to the invitedEvents of the invited users
      await Promise.all(
        invitedUsers.map(async (userID) => {
          const userRef = doc(db, "users", userID);
          await updateDoc(userRef, {
            invitedEvents: arrayUnion(eventRef),
          });
        })
      );

      const usersSnapshot = await getDocs(
        query(
          collection(db, "users"),
          where("invitedEvents", "array-contains", eventRef)
        )
      );

      // Remove the event from the invitedEvents of users who are no longer invited
      await Promise.all(
        usersSnapshot.docs.map(async (userDoc: { id: any }) => {
          const userId = userDoc.id;

          if (!invitedUsers.includes(userId)) {
            const userRef = doc(db, "users", userId);
            await updateDoc(userRef, {
              invitedEvents: arrayRemove(eventRef),
              registeredEvents: arrayRemove(eventRef),
            });
          }
        })
      );

      await updateDoc(eventRef, {
        title,
        type,
        description,
        date,
        location,
        isExclusive,
        invitedUsers: invitedUsers.map(
          (userId) => doc(db, "users", userId) as DocumentReference
        ),
        participants: participants.map(
          (userId) => doc(db, "users", userId) as DocumentReference
        ),
        tags,
      });
      return { success: true, message: "Event updated successfully" };
    } catch (error: any) {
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

      let ownerName = "Unknown";
      let ownerEmail = "Unknown";

      if (eventData.owner) {
        const ownerRef = doc(db, "users", eventData.owner);
        const ownerSnap = await getDoc(ownerRef);
        if (ownerSnap.exists()) {
          ownerName = ownerSnap.data().name;
          ownerEmail = ownerSnap.data().email;
        }
      }

      const event: Event = {
        id: eventSnap.id,
        title: eventData.title,
        type: eventData.type,
        description: eventData.description || "",
        location: eventData.location,
        owner: eventData.owner,
        ownerName,
        ownerEmail,
        date,
        time,
        participants: eventData.participants || [],
        isExclusive: eventData.isExclusive || false,
        invitedUsers: eventData.invitedUsers || [],
        declinedUsers: eventData.declinedUsers || [],
        tags: eventData.tags || [],
        comments: [],
      };

      return { success: true, message: "Event fetched successfully", event };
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
   * Method to fetch all registered users of an event.
   * @param eventId id of event
   * @returns array of the users as CustomUser objects
   */
  const fetchRegisteredUsers = async (
    eventId: string
  ): Promise<CustomUser[]> => {
    try {
      setEventLoading(true);

      const eventDocRef = doc(db, "events", eventId);
      const eventDocSnap = await getDoc(eventDocRef);
      if (!eventDocSnap.exists()) {
        return [];
      }

      const eventData = eventDocSnap.data();
      const participants = eventData?.participants || [];

      const userInfo = await Promise.all(
        participants.map(async (participant: DocumentReference) => {
          if (participant instanceof DocumentReference) {
            const participantDocSnap = await getDoc(participant);
            if (participantDocSnap.exists()) {
              const userData = participantDocSnap.data();
              return {
                uid: participantDocSnap.id,
                name: userData?.name || "Unknown User",
                email: userData?.email || null,
                registeredEvents: userData?.registeredEvents || [],
                invitedEvents: userData?.invitedEvents || [],
                declinedEvents: userData?.declinedEvents || [],
                arrangedEvents: userData?.arrangedEvents || [],
                isAdmin: userData?.isAdmin || false,
                isSuperAdmin: userData?.isSuperAdmin || false,
              } as CustomUser;
            }
          }

          return {
            uid: "Unknown",
            name: "Unknown User",
            email: null,
            registeredEvents: [],
            invitedEvents: [],
            declinedEvents: [],
            arrangedEvents: [],
            isAdmin: false,
            isSuperAdmin: false,
          } as unknown as CustomUser;
        })
      );

      return userInfo;
    } catch (error) {
      console.error("Error fetching registered users:", error);
      return [];
    } finally {
      setEventLoading(false);
    }
  };

  /**
   * Method to fetch all invited users of an event.
   * @param eventId id of event
   * @returns array of the users as CustomUser objects
   */
  const fetchInvitedUsers = async (eventId: string): Promise<CustomUser[]> => {
    try {
      setEventLoading(true);

      const eventDocRef = doc(db, "events", eventId);
      const eventDocSnap = await getDoc(eventDocRef);
      if (!eventDocSnap.exists()) {
        return [];
      }

      const eventData = eventDocSnap.data();
      const invitedUsers = eventData?.invitedUsers || [];

      const userInfo = await Promise.all(
        invitedUsers.map(async (invitedUser: DocumentReference) => {
          if (invitedUser instanceof DocumentReference) {
            const participantDocSnap = await getDoc(invitedUser);
            if (participantDocSnap.exists()) {
              const userData = participantDocSnap.data();
              return {
                uid: participantDocSnap.id,
                name: userData?.name || "Unknown User",
                email: userData?.email || null,
                registeredEvents: userData?.registeredEvents || [],
                invitedEvents: userData?.invitedEvents || [],
                declinedEvents: userData?.declinedEvents || [],
                arrangedEvents: userData?.arrangedEvents || [],
                isAdmin: userData?.isAdmin || false,
                isSuperAdmin: userData?.isSuperAdmin || false,
              } as CustomUser;
            }
          }

          return {
            uid: "Unknown",
            name: "Unknown User",
            email: null,
            registeredEvents: [],
            invitedEvents: [],
            declinedEvents: [],
            arrangedEvents: [],
            isAdmin: false,
            isSuperAdmin: false,
          } as unknown as CustomUser;
        })
      );

      return userInfo;
    } catch (error) {
      console.error("Error fetching registered users:", error);
      return [];
    } finally {
      setEventLoading(false);
    }
  };

  /**
   * Method to fetch all declined users of an event.
   * @param eventId ID of the event
   * @returns array of the users as CustomUser objects
   */
  const fetchDeclinedUsers = async (eventId: string): Promise<CustomUser[]> => {
    try {
      setEventLoading(true);

      const eventDocRef = doc(db, "events", eventId);
      const eventDocSnap = await getDoc(eventDocRef);
      if (!eventDocSnap.exists()) {
        return [];
      }

      const eventData = eventDocSnap.data();
      const declinedUsers = eventData?.declinedUsers || [];

      const userInfo = await Promise.all(
        declinedUsers.map(async (declinedUser: DocumentReference) => {
          if (declinedUser instanceof DocumentReference) {
            const participantDocSnap = await getDoc(declinedUser);
            if (participantDocSnap.exists()) {
              const userData = participantDocSnap.data();
              return {
                uid: participantDocSnap.id,
                name: userData?.name || "Unknown User",
                email: userData?.email || null,
                registeredEvents: userData?.registeredEvents || [],
                invitedEvents: userData?.invitedEvents || [],
                declinedEvents: userData?.declinedEvents || [],
                arrangedEvents: userData?.arrangedEvents || [],
                isAdmin: userData?.isAdmin || false,
                isSuperAdmin: userData?.isSuperAdmin || false,
              } as CustomUser;
            }
          }

          return {
            uid: "Unknown",
            name: "Unknown User",
            email: null,
            registeredEvents: [],
            invitedEvents: [],
            declinedEvents: [],
            arrangedEvents: [],
            isAdmin: false,
            isSuperAdmin: false,
          } as unknown as CustomUser;
        })
      );

      return userInfo;
    } catch (error) {
      console.error("Error fetching event users:", error);
      return [];
    } finally {
      setEventLoading(false);
    }
  };

  /**
   * Method to accept an invite to an event.
   * @param eventId The ID of the event to accept.
   * @returns An object with a success flag and a message.
   */
  const acceptInvite = async (eventId: string) => {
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

      await updateDoc(userDocRef, {
        registeredEvents: arrayUnion(eventDocRef),
        declinedEvents: arrayRemove(eventDocRef),
      });

      await updateDoc(eventDocRef, {
        participants: arrayUnion(userDocRef),
        declinedUsers: arrayRemove(userDocRef),
      });
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setEventLoading(false);
    }
  };

  /**
   * Method to decline an invite to an event.
   * @param eventId The ID of the event to decline.
   * @returns An object with a success flag and a message.
   */
  const declineInvite = async (eventId: string) => {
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

      await updateDoc(userDocRef, {
        declinedEvents: arrayUnion(eventDocRef),
        registeredEvents: arrayRemove(eventDocRef),
      });

      await updateDoc(eventDocRef, {
        declinedUsers: arrayUnion(userDocRef),
        participants: arrayRemove(userDocRef),
      });
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setEventLoading(false);
    }
  };

  return {
    allEvents,
    registeredEvents,
    arrangedEvents,
    invitedEvents,
    preferedEvents,
    eventLoading,
    event,
    register,
    unregister,
    createEvent,
    fetchEvent,
    deleteEvent,
    updateEvent,
    fetchRegisteredUsers,
    fetchInvitedUsers,
    fetchDeclinedUsers,
    acceptInvite,
    declineInvite,
  };
};
export default useEvents;
