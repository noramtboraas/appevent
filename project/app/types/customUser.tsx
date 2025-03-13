import { User } from "firebase/auth";
export interface CustomUser extends User {
  name?: string;
  email: string | null;
  registeredEvents?: string[];
  invitedEvents?: string[];
  declinedEvents?: string[];
  arrangedEvents?: string[];
  selectedInterests?: string[];
  favoriteLocations?: string[];
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
}
