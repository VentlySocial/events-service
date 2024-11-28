import { QueryTypes } from 'sequelize';
import sequelize from '../config/db';
import rsvp, { RSVP, RSVPStatus } from '../models/rsvp';
import { rsvpRequestService } from './rsvpRequestService';
import e from 'express';
import userService from './userService';
import { LRUCache } from 'lru-cache';
import { ticketTierService } from './ticketTierService';

export class RsvpService {

  private rsvpCache: LRUCache<number, number>;
  private ticketTierRsvpCache: LRUCache<number, number>;
  private userRsvpCache: LRUCache<{eventId: number, userId: string}, boolean>;
  private rsvpPhotosCache: LRUCache<number, {photoId: string, photoBlurhash: string}[]>

  constructor() {
    this.rsvpCache = new LRUCache({ max: 100000 }); // 5 minutes
    this.ticketTierRsvpCache = new LRUCache({ max: 100000 }); // 5 minutes
    this.userRsvpCache = new LRUCache({ max: 100000 }); // 5 minutes
    this.rsvpPhotosCache = new LRUCache({ max: 100000 });
    
  }

  async rsvp(eventId: number, userId: string, status: RSVPStatus, ticketTierId?: number, stripeTransactionId?: string) {
    try {
      const rsvp = await RSVP.findOne({ where: { eventId, userId } });
      if (rsvp && status == RSVPStatus.NOT_GOING) {
        await rsvp.destroy();
      } else if(!rsvp) {
        
        await RSVP.create({ userId, eventId, ticketTierId, stripeTransactionId, status });
      } else {
        throw new Error(`Already RSVPed!`);
      }

      this.rsvpCache.delete(eventId);
      this.rsvpPhotosCache.delete(eventId);
      this.userRsvpCache.delete({eventId: eventId, userId: userId});
      if (ticketTierId) {
        this.ticketTierRsvpCache.delete(ticketTierId);
        ticketTierService.invalidateRemainingTicketsForTierCache(ticketTierId);
      }
    } catch (error: any) {
      throw new Error(`Failed to RSVP: ${error.message}`);
    }
  }

  async getRsvpCountForTier(ticketTierId: number) {
    try {
      const rsvpCount = this.ticketTierRsvpCache.get(ticketTierId);
      if (rsvpCount) {
        return rsvpCount;
      }
      const count = await RSVP.count({ where: { ticketTierId } });
      this.ticketTierRsvpCache.set(ticketTierId, count);
      return count;
    } catch (error: any) {
      throw new Error(`Failed to get RSVP count for tier: ${error.message}`);
    }
  }

  async getRsvps(eventId: number) {
    try {
      const rsvps = await RSVP.findAll({
        where: { eventId },
        attributes: ['userId', 'status'],
        order: [['createdAt', 'ASC']]
      });
      return rsvps;
    } catch (error: any) {
      throw new Error(`Failed to retrieve RSVPs: ${error.message}`);
    }
  }

  async getRsvpCount(eventId: number, force: boolean = false): Promise<number> {
    var count = this.rsvpCache.get(eventId);
    if (count && !force) {
      return count;
    }
    count = await this._getRsvpCount(eventId);
    this.rsvpCache.set(eventId, count);
    return count;
  }

  async _getRsvpCount(eventId: number): Promise<number> {
    try {

      const query = "SELECT COUNT(*) as records FROM rsvps WHERE eventId = :eventId AND status = 0";
      const c = await sequelize.query(query, {
        replacements: { eventId },
        type: QueryTypes.SELECT
      });


      const count = (c[0] as any).records as number;
      console.log(count);

      return count;
    } catch (error: any) {
      throw new Error(`Failed to retrieve RSVP count: ${error.message}`);
    }
  }

  async hasUserRsvpd(eventId: number, userId: string, force: boolean = false): Promise<boolean> {
    const hasRsvpd = this.userRsvpCache.get({eventId: eventId, userId: userId});
    if (hasRsvpd && !force) {
      return hasRsvpd;
    }
    const result = await this._hasUserRsvpd(eventId, userId);
    this.userRsvpCache.set({eventId: eventId, userId: userId}, result);
    return result;
  }

  async _hasUserRsvpd(eventId: number, userId: string): Promise<boolean> {
    try {
      const rsvp = await RSVP.findOne({ where: { eventId, userId } });
      return !!rsvp; // Returns true if rsvp exists, false otherwise
    } catch (error: any) {
      throw new Error(`Failed to check if user has RSVP'd: ${error.message}`);
    }
  }

  async getRandomUserRsvpPhotos(eventId: number) {
    try {
      const results = this.rsvpPhotosCache.get(eventId);
      if (results)
        return results;

      const rsvps = await RSVP.findAll({ attributes: ['userId'], where: { eventId } });

      const photoResults: {photoId: string, photoBlurhash: string}[] = [];
      
      for (const rsvp of rsvps) {
        const user = await userService.getUser(rsvp.userId);
        if (user.profilePhotoId && user.profilePhotoId.length > 0) {
          photoResults.push({
            photoId: user.profilePhotoId ?? "",
            photoBlurhash: user.profilePhotoBlurhash ?? ""
          })
          if (photoResults.length >= 3) {
            break;
          }
        }
      }

      if (photoResults.length < 3 && rsvps.length > photoResults.length) {
        for (let i = photoResults.length; i < Math.min(3, rsvps.length); i++) {
          photoResults.push({
            photoId: "",
            photoBlurhash: ""
          })
        }
      }

      this.rsvpPhotosCache.set(eventId, photoResults);
      return photoResults;
    } catch (error: any) {
      throw new Error(`Failed to retrieve random user RSVP photos: ${error.message}`);
    }
  }
}


export const rsvpService = new RsvpService();