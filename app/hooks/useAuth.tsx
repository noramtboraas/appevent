"use client";
import { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import { IdTokenResult, onAuthStateChanged, User } from "firebase/auth";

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

  const fakeUser: User = {
    uid: "12345",
    email: "testuser@example.com",
    emailVerified: false,
    isAnonymous: false,
    metadata: {
      creationTime: "",
      lastSignInTime: "",
    },
    providerData: [],
    refreshToken: "",
    tenantId: null,
    displayName: null,
    phoneNumber: null,
    photoURL: null,
    delete: function (): Promise<void> {
      throw new Error("Function not implemented.");
    },
    getIdToken: function (forceRefresh?: boolean): Promise<string> {
      throw new Error("Function not implemented.");
    },
    getIdTokenResult: function (
      forceRefresh?: boolean
    ): Promise<IdTokenResult> {
      throw new Error("Function not implemented.");
    },
    reload: function (): Promise<void> {
      throw new Error("Function not implemented.");
    },
    toJSON: function (): object {
      throw new Error("Function not implemented.");
    },
    providerId: "",
  };

  const login = async () => {
    return { success: true, message: "User authenticated" };
  };

  const register = async () => {
    return { success: true, message: "User registered" };
  }

  return { user, login, register, loading };
};

export default useAuth;
