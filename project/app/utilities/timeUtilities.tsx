"use client";
import { Timestamp } from "firebase/firestore";

export function formatFirestoreTimestamp(timestamp: { seconds: number; nanoseconds: number }) {
  const date = new Date(timestamp.seconds * 1000); 

  const dateString = date.toISOString().split("T")[0]; // "YYYY-MM-DD"
  const timeString = date.toISOString().split("T")[1].slice(0, 5); // "HH:mm"

  return { date: dateString, time: timeString };
}