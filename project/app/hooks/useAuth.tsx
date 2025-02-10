"use client";
import { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  User,
} from "firebase/auth";

const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await signInWithEmailAndPassword(auth, email, password);
      setUser(response.user);
      console.log("User signed in");
      console.log(response.user);
      return { success: true, message: "Successfully sign in" };
    } catch (error: any) {
      console.error("Error in signIn: ", error.message);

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

  return { user, login, register, loading };
};

export default useAuth;
