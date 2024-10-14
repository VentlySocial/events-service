import { QueryTypes } from 'sequelize';
import sequelize from '../config/db';
import { RSVP, RSVPStatus } from '../models/rsvp';
import { rsvpRequestService } from './rsvpRequestService';
import e from 'express';
import userService from './userService';


export class RsvpService {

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
    } catch (error: any) {
      throw new Error(`Failed to RSVP: ${error.message}`);
    }
  }

  async getRsvpCountForTier(ticketTierId: number) {
    try {
      const count = await RSVP.count({ where: { ticketTierId } });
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

  async getRsvpCount(eventId: number): Promise<number> {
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

  async hasUserRsvpd(eventId: number, userId: string): Promise<boolean> {
    try {
      const rsvp = await RSVP.findOne({ where: { eventId, userId } });
      return !!rsvp; // Returns true if rsvp exists, false otherwise
    } catch (error: any) {
      throw new Error(`Failed to check if user has RSVP'd: ${error.message}`);
    }
  }

  async getRandomUserRsvpPhotos(eventId: number) {
    try {
      const rsvps = await RSVP.findAll({ attributes: ['userId'], where: { eventId }, limit: 3 });
      return await Promise.all(rsvps.map(async (rsvp) => {
        const user = await userService.getUser(rsvp.userId);
        return {
          photoId: user.profilePhotoId,
          photoBlurhash: user.profilePhotoBlurhash
        }
      }));
    } catch (error: any) {
      throw new Error(`Failed to retrieve random user RSVP photos: ${error.message}`);
    }
  }
}


export const rsvpService = new RsvpService();