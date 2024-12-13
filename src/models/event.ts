import { Model, DataTypes, Sequelize } from 'sequelize';
import { Category } from './category';
import { TicketTier, transformTicketTier } from './ticketTiers';
import { rsvpService } from '../services/rsvpService';
import sequelize from '../config/db';
import { ShortUrlEncoder } from '../utils/shortUrls';
import { Point } from './point';
import { EventCohost } from './eventCohost';
import eventCohostService from '../services/eventCohostService';
import { transformCohost } from './eventCohost';
import { ticketTierService } from '../services/ticketTierService';
import { categoryService } from '../services/categoryService';
import userService from '../services/userService';
import { organizationService } from '../services/organizationService';
import { citiesService } from '../services/citiesService';
import moment from 'moment';

export enum EventVisibility {
  PUBLIC = 0,
  INVITE_ONLY = 1
}

export enum RSVPType {
  OPEN = 0,
  REQUEST_TO_JOIN = 1
}

export enum EVENT_INVITATION_TYPE {
  SINGLE_URL = 0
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
  public location!: Point;
  public location_label!: string;
  public description?: string;
  public photoId?: string;
  public photoBlurhash?: string;
  public start!: Date;
  public end?: Date;
  public eventInvitationTypeId!: EVENT_INVITATION_TYPE;
  public visibility!: EventVisibility;
  public rsvpType!: RSVPType;
  public categoryId!: number;
}

Event.init({
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  uuid: {
    type: DataTypes.STRING(64),
    defaultValue: DataTypes.UUIDV4,
    allowNull: false
  },
  shortUrl: {
    type: DataTypes.STRING(64),
    allowNull: false
  },
  userId: {
    type: DataTypes.STRING(64),
    allowNull: false,
  },
  organizationId: {
    type: DataTypes.STRING(64),
    allowNull: true,
  },
  name: {
    type: new DataTypes.STRING(128),
    allowNull: false,
    validate: {
      notEmpty: true,
    }
  },
  location: {
    type: new DataTypes.GEOMETRY("POINT", 4326),
    allowNull: false,
    
  },
  location_label: {
    type: new DataTypes.STRING(128),
    allowNull: false,
  },
  description: {
    type: new DataTypes.TEXT,
    allowNull: true,
  },
  photoId: {
    type: DataTypes.STRING(64),
    allowNull: true,
  },
  photoBlurhash: {
    type: new DataTypes.STRING(128),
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
    type: DataTypes.INTEGER,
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
  rsvpType: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cityId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  }
}, {
  sequelize,
  tableName: 'events',  // Specify the table name as needed
  timestamps: true,     // Enable timestamps (createdAt, updatedAt)
  indexes: [
    {
      fields: ['location'],
      type: 'SPATIAL'
    }
  ]
});

export async function translateEvent(event: Event, userId?: string) {


  const rsvpCount = await rsvpService.getRsvpCount(event.id);
  var rsvpPhotos: {photoId: string | undefined, photoBlurhash: string | undefined}[] = [];
  if (rsvpCount > 0) {
    rsvpPhotos = await rsvpService.getRandomUserRsvpPhotos(event.id);
  }

  const category = await categoryService.getCategory(event.categoryId);
  const city = await citiesService.getCityById(event.cityId);

  if (userId) {
    const evt = {
      id: event.uuid,
      shortUrl: event.shortUrl,
      userId: event.userId,
      cityId: city?.uuid,
      organizationId: event.organizationId,
      name: event.name,
      location: event.location,
      locationLabel: event.location_label,
      description: event.description,
      photoId: event.photoId,
      photoBlurhash: event.photoBlurhash,
      eventInvitationTypeId: event.eventInvitationTypeId,
      start: moment.utc(event.start).toDate(),
      end: event.end ? moment.utc(event.end).toDate() : undefined,
      isHost: (await eventCohostService.isUserCohost(event.id, userId, false)),
      visibility: event.visibility,
      language: event.language,
      categoryId: event.categoryId,
      categoryEmoji: category?.emoji ?? "",
      categoryName: category?.label ?? "General",
      lowestPrice: "",
      hasUserRsvpd: await rsvpService.hasUserRsvpd(event.id, userId),
      rsvp: rsvpCount,
      hosts: await Promise.all((await eventCohostService.getCohostsByEvent(event.id)).map((cohost) => {
        return transformCohost(cohost)
      })),
      rsvpPhotos: rsvpPhotos,
      ticketTiers: await Promise.all((await ticketTierService.getTicketTiers(event.id)).map(async (ticketTier) => {
        return await transformTicketTier(ticketTier)
      })),
      rsvpType: event.rsvpType
    };

    var lowest = -1;

    for (const ticketTier of evt.ticketTiers) {
      if (ticketTier && ticketTier.price) {
        if (lowest === -1 || ticketTier.price < lowest) {
          lowest = ticketTier.price;
        }
      }
    }

    evt.lowestPrice = lowest > 0? `$${lowest.toFixed(2)}` : "Free";

    return evt;

  } else {

    const evt = {
      id: event.uuid,
      shortUrl: event.shortUrl,
      userId: event.userId,
      cityId: city?.uuid,
      organizationId: event.organizationId,
      name: event.name,
      location: event.location,
      locationLabel: event.location_label,
      description: event.description,
      photoId: event.photoId,
      photoBlurhash: event.photoBlurhash,
      start: moment.utc(event.start).toDate(),
      end: event.end ? moment.utc(event.end).toDate() : undefined,
      eventInvitationTypeId: event.eventInvitationTypeId,
      isHost: false,
      visibility: event.visibility,
      language: event.language,
      categoryId: event.categoryId,
      categoryEmoji: category?.emoji ?? "",
      categoryName: category?.label ?? "General",
      lowestPrice: "",
      hasUserRsvpd: false,
      rsvp: rsvpCount,
      hosts: await Promise.all((await eventCohostService.getCohostsByEvent(event.id)).map((cohost) => {
        return transformCohost(cohost)
      })),
      rsvpPhotos: rsvpPhotos,
      ticketTiers: await Promise.all((await ticketTierService.getTicketTiers(event.id)).map(async (ticketTier) => {
        return await transformTicketTier(ticketTier)
      })),
      rsvpType: event.rsvpType
    };

    var lowest = -1;

    for (const ticketTier of evt.ticketTiers) {
      if (ticketTier && ticketTier.price) {
        if (lowest === -1 || ticketTier.price < lowest) {
          lowest = ticketTier.price;
        }
      }
    }

    evt.lowestPrice = lowest > 0? `$${lowest.toFixed(2)}` : "Free";

    return evt;
  }
}

export async function translateSimpleEvent(event: Event) {

  const category = await categoryService.getCategory(event.categoryId);
  const rsvpCount = await rsvpService.getRsvpCount(event.id);
  const host = event.userId ? await userService.getUser(event.userId) : null;
  const organization = event.organizationId ? await organizationService.getOrganization(event.organizationId) : null;

  return {
    id: event.uuid,
    name: event.name,
    shortUrl: event.shortUrl,
    photoId: event.photoId,
    photoBlurhash: event.photoBlurhash,
    hostPhotoId: organization && organization.profilePhotoId ? organization.profilePhotoId : host && host.profilePhotoId ? host.profilePhotoId : null,
    hostPhotoBlurhash: organization && organization.profilePhotoBlurhash ? organization.profilePhotoBlurhash : host && host.profilePhotoBlurhash ? host.profilePhotoBlurhash : null,
    categoryName: category?.label ?? "General",
    categoryEmoji: category?.emoji ?? "",      
    ticketTiers: await Promise.all((await ticketTierService.getTicketTiers(event.id)).map(async (ticketTier) => {
      return await transformTicketTier(ticketTier)
    })),
    cohosts: await Promise.all((await eventCohostService.getCohostsByEvent(event.id)).map((cohost) => {
      return transformCohost(cohost)
    })),
    attendees: await Promise.all((await rsvpService.getRsvps(event.id)).map(async (rsvp) => {
      const user = await userService.getUser(rsvp.userId);
      const simpleUser = userService.getSimpleUser(user);
      return simpleUser;
    })),
    location_label: event.location_label,
    start: moment.utc(event.start).toDate(),
    rsvps: rsvpCount,
    location: event.location,
  }
}


export async function translateEvents(events: Event[]) {

  const evts = await Promise.all(events.map(async (event) => {
    return (await translateSimpleEvent(event)) 
  }));

  return evts.sort((a, b) => {
    // First sort by rsvps in descending order
    if (b.rsvps !== a.rsvps) {
      return b.rsvps - a.rsvps;
    }
    // If rsvps are equal, sort by start date in ascending order
    return new Date(a.start).getTime() - new Date(b.start).getTime();
  });

}

export async function getShortUrl(eventId: number) {
  const shortUrl = ShortUrlEncoder.encode(eventId);
  return shortUrl;
}

export default Event;