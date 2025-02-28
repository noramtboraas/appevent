import { User } from "firebase/auth";

export interface CustomUser extends User {
  name?: string;
  email: string | null;
  registeredEvents?: string[];
  arrangedEvents?: string[];
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
}
