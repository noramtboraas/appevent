import { Timestamp } from "firebase/firestore";

export interface Comment {
    userId: string;
    text: string;
    timestamp: Timestamp;
  }