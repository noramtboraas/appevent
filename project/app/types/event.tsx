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
  participants: Array<string>;
  isExclusive?: boolean;
  invitedUsers?: Array<string>;
  declinedUsers?: Array<string>;
  comments: Array<Comment>;
}
