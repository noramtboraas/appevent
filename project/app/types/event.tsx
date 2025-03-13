import { CustomUser } from "../types/customUser";
export interface Event {
  id: string;
  title: string;
  type: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  owner: string;
  ownerName: string;
  ownerEmail: string;
  participants: Array<CustomUser>;
  isExclusive?: boolean;
  invitedUsers?: Array<CustomUser>;
  declinedUsers?: Array<CustomUser>;
  comments: Array<Comment>;
  tags?: Array<string>;
}
