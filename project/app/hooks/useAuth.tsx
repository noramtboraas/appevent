"use client";
import { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  collection,
  getDocs,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { CustomUser } from "../types/customUser";

/**
 * Custom hook to manage user authentication.
 * @returns An object with all the necessary authentication methods and user data.
 */
const useAuth = () => {
  const [user, setUser] = useState<CustomUser | null>(null);
  const [userLoading, setUserLoading] = useState<boolean>(true);
  const [allUsers, setAllUsers] = useState<CustomUser[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        getUserData(user.uid);
      } else {
        setUser(null);
      }
      setUserLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /**
   * Sets the admin status of a user.
   *
   * @param {string} userId - The ID of the user to update.
   * @param {boolean} isAdmin - The admin status to set for the user.
   * @throws {Error} If the current user is not a superadmin.
   * @returns {Promise<void>} A promise that resolves when the admin status is updated.
   */
  const setAdmin = async (userId: string, isAdmin: boolean) => {
    setUserLoading(true);
    try {
      if (!user?.isSuperAdmin) {
        return { success: false, message: "You are not a superadmin" };
      }
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, { isAdmin: isAdmin });

      return { success: true, message: "User admin status updated" };
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setUserLoading(false);
    }
  };

  /**
   * Authenticates a user and retrieves user data.
   *
   * @param {string} email - The user's email address.
   * @param {string} password - The user's password.
   * @returns {Promise<{ success: boolean; message: string }>}
   *   A promise resolving to an object with:
   *   - `success`: Indicates whether authentication was successful.
   *   - `message`: Provides additional details or error messages.
   */
  const login = async (email: string, password: string) => {
    setUserLoading(true);
    try {
      const response = await signInWithEmailAndPassword(auth, email, password);
      setUser(response.user);
      getUserData(response.user.uid);
      return { success: true, message: "Successfully sign in" };
    } catch (error: any) {
      console.error("Error logging in: ", error.message);
      let message = error.message;

      if (message.includes("(auth/invalid-email)")) {
        message = "Invalid email";
      } else if (message.includes("(auth/user-not-found)")) {
        message = "User not found";
      } else if (message.includes("(auth/invalid-credential)")) {
        message = "Wrong password";
      }

      return { success: false, message: message };
    } finally {
      setUserLoading(false);
    }
  };

  /**
   * Registers a new user and creates a new user document in the database.
   * @param email - the user's email
   * @param password - the user's password
   * @returns {Promise<{ success: boolean; message: string }>}
   *  A promise resolving to an object with:
   * - `success`: Indicates whether registration was successful.
   * - `message`: Provides additional details or error messages.
   */
  const register = async (email: string, password: string, name: string) => {
    setUserLoading(true);
    try {
      const response = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await setDoc(doc(db, "users", response.user.uid), {
        name: name,
        email: email,
        registeredEvents: [],
        arrangedEvents: [],
        declinedEvents: [],
        isAdmin: false,
        isSuperAdmin: false,
      });

      setUser(response.user);
      getUserData(response.user.uid);
      return { success: true, message: "User registered" };
    } catch (error: any) {
      console.error("Error registering user: ", error.message);

      let message = error.message;

      if (message.includes("(auth/email-already-in-use)")) {
        message = "Email already registered";
      } else if (message.includes("(auth/weak-password)")) {
        message = "Weak password";
      } else if (message.includes("(auth/invalid-email)")) {
        message = "Invalid email";
      }

      return { success: false, message: message };
    } finally {
      setUserLoading(false);
    }
  };

  /**
   * Logs out the current user
   */
  const logout = async () => {
    setUserLoading(true);
    try {
      await auth.signOut();
      setUser(null);
    } catch (error: any) {
      console.error("Error logging out: ", error.message);
    } finally {
      setUserLoading(false);
    }
  };

  /**
   * Retrieves user data from database
   * @param userId - the user id
   */
  const getUserData = async (userId: string) => {
    try {
      const docRef = doc(db, "users", userId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUser((prevUser) =>
          prevUser
            ? {
                ...prevUser,
                name: data.name || "",
                email: data.email || "",
                registeredEvents: data.registeredEvents || [],
                arrangedEvents: data.arrangedEvents || [],
                declinedEvents: data.declinedEvents || [],
                isAdmin: data.isAdmin || false,
                isSuperAdmin: data.isSuperAdmin || false,
                favoriteLocations: data.favoriteLocations || [],
                selectedInterests: data.selectedInterests || [],
              }
            : (data as CustomUser)
        );
      }
    } catch (error: any) {
      console.error("Error updating user data:", error);
    }
  };

  /**
   * Retrieves all users from the database and updates the users state
   */
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const usersList: CustomUser[] = snapshot.docs.map((doc) => {
        const data = doc.data();

        return {
          uid: doc.id,
          name: data.name ?? "Unknown",
          email: data.email ?? null,
          registeredEvents: data.registeredEvents ?? [],
          arrangedEvents: data.arrangedEvents ?? [],
          declinedEvents: data.declinedEvents ?? [],
          isAdmin: data.isAdmin ?? false,
          isSuperAdmin: data.isSuperAdmin ?? false,
        } as unknown as CustomUser;
      });

      setAllUsers(usersList);
    });

    return () => unsubscribe();
  }, [db]);

  return { user, login, register, logout, setAdmin, userLoading, allUsers };
};

export default useAuth;
