import { User } from "firebase/auth";
export interface CustomUser extends User {
  name?: string;
  email: string | null;
  registeredEvents?: string[];
  invitedEvents?: string[];
  declinedEvents?: string[];
  arrangedEvents?: string[];
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
}
