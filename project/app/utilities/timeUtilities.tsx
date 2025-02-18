"use client";
import { Timestamp } from "firebase/firestore";

/**
 * Method to format a Firestore Timestamp object to a date and time string
 * @param timestamp Firestore Timestamp object
 * @returns object with date in the format "YYYY-MM-DD" and time in the format "HH:mm"
 */
export function formatFirestoreTimestamp(timestamp: {
  seconds: number;
  nanoseconds: number;
}) {
  const date = new Date(timestamp.seconds * 1000);

  const dateString = date.toISOString().split("T")[0]; // "YYYY-MM-DD"
  const timeString = date.toISOString().split("T")[1].slice(0, 5); // "HH:mm"

  return { date: dateString, time: timeString };
}

/**
 * Method to convert a date and time string to a Firestore Timestamp object
 * @param date date string in the format "YYYY-MM-DD"
 * @param time time string in the format "HH:mm"
 * @returns Firestore Timestamp object
 */
export function convertFirestoreTimestamp(
  date: string,
  time: string
): Date {
    const [year, month, day] = date.split("-");
    const [hour, minute] = time.split(":");
  
    const combinedDateTimeString = `${year}-${month}-${day}T${hour}:${minute}:00`;
  
    return new Date(combinedDateTimeString);
  
}
