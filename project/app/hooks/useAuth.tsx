"use client";
import { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../config/firebase";

interface CustomUser extends User {
  name?: string;
  registeredEvents?: string[];
  arrangedEvents?: string[];
}

const useAuth = () => {
  const [user, setUser] = useState<CustomUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        updateUserData(user.uid);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await signInWithEmailAndPassword(auth, email, password);
      setUser(response.user);
      updateUserData(response.user.uid);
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
      setLoading(false);
    }
  };

  const register = async () => {
    return { success: true, message: "User registered" };
  };

  const updateUserData = async (userId: string) => {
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
                registeredEvents: data.registeredEvents || [],
                arrangedEvents: data.arrangedEvents || [],
              }
            : (data as CustomUser)
        );
      }
    } catch (error: any) {
      console.error("Error updating user data:", error);
    }
  };

  return { user, login, register, loading };
};

export default useAuth;
