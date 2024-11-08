import { Point } from "./point";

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
  location: Point;
}
