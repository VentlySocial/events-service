import { Model, DataTypes, Sequelize } from 'sequelize';
import { Category } from './category';
import { TicketTier } from './ticketTiers';
import { rsvpService } from '../services/rsvpService';
import sequelize from '../config/db';
import { ShortUrlEncoder } from '../utils/shortUrls';

export enum EventVisibility {
  PUBLIC = 0,
  INVITE_ONLY = 1
}

export enum RSVPType {
  OPEN = 0,
  REQUEST_TO_JOIN = 1
}

export class Event extends Model {
  public id!: number;
  public uuid!: string;
  public shortUrl!: string;
  public userId?: string;
  public organizationId?: string;
  public cityId!: number;
  public name!: string;
  public language!: string;
  public latitude!: number;
  public longitude!: number;
  public location_label!: string;
  public description?: string;
  public photoId?: number;
  public photoBlurhash?: string;
  public start!: Date;
  public end?: Date;
  public visibility!: EventVisibility;
  public rsvpType!: RSVPType;
  public categoryId!: Category;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Event.init({
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  uuid: {
    type: DataTypes.STRING,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false
  },
  shortUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  organizationId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  name: {
    type: new DataTypes.STRING(128),
    allowNull: false,
    validate: {
      notEmpty: true,
    }
  },
  latitude: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      isFloat: true,
      min: -90,
      max: 90,
    }
  },
  longitude: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      isFloat: true,
      min: -180,
      max: 180,
    }
  },
  description: {
    type: new DataTypes.TEXT,
    allowNull: true,
  },
  photoId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
  },
  start: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: true,
    }
  },
  end: {
    type: DataTypes.DATE,
    allowNull: true,
    validate: {
      isDate: true
    }
  },
  eventInvitationTypeId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  visibility: {
    type: DataTypes.ENUM('public', 'private', 'protected'),
    allowNull: false,
  },
  language: {
    type: new DataTypes.STRING(64),
    allowNull: false,
  },
  categoryId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
}, {
  sequelize,
  tableName: 'events',  // Specify the table name as needed
  timestamps: true,     // Enable timestamps (createdAt, updatedAt)
});

export async function translateEvent(event: Event, userId?: string) {
  if (userId) {
    return {
      id: event.uuid,
      shortUrl: event.shortUrl,
      userId: event.userId,
      organizationId: event.organizationId,
      name: event.name,
      latitude: event.latitude,
      longitude: event.longitude,
      locationLabel: event.location_label,
      description: event.description,
      photoId: event.photoId,
      photoBlurhash: event.photoBlurhash,
      start: event.start,
      end: event.end,
      visibility: event.visibility,
      language: event.language,
      categoryId: event.categoryId,
      rsvp: await rsvpService.getRsvpCount(event.id),
      hasUserRsvpd: await rsvpService.hasUserRsvpd(event.id, userId)
    };

  } else {

    return {
      id: event.uuid,
      shortUrl: event.shortUrl,
      userId: event.userId,
      organizationId: event.organizationId,
      name: event.name,
      latitude: event.latitude,
      longitude: event.longitude,
      locationLabel: event.location_label,
      description: event.description,
      photoId: event.photoId,
      photoBlurhash: event.photoBlurhash,
      start: event.start,
      end: event.end,
      visibility: event.visibility,
      language: event.language,
      categoryId: event.categoryId,
      rsvp: await rsvpService.getRsvpCount(event.id),
    };
  }
}


export async function translateEvents(events: Event[], userId?: string) {

  return await Promise.all(events.map(async event => { return translateEvent(event, userId) }));

}

export async function getShortUrl(eventId: number) {
  const shortUrl = ShortUrlEncoder.encode(eventId);
  return shortUrl;
}

export default Event;