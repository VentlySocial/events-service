import EventCohost from "./eventCohost";
import { Point } from "./point";
import { SimpleUser } from "./simpleUser";
import { TicketTier } from "./ticketTiers";

export interface SimpleEvent {
  id: string;
  name: string;
  shortUrl: string;
  photoId: string;
  photoBlurhash: string;
  hostPhotoId: string;
  hostPhotoBlurhash: string;
  categoryName: string;
  categoryEmoji: string;
  start: Date;
  rsvps: number;
  ticketTiers: TicketTier[];
  cohosts: EventCohost[];
  attendees: SimpleUser[];
  location: Point;
}
