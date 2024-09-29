import { RSVP } from '../models/rsvp';
import { rsvpRequestService } from './rsvpRequestService';


export class RsvpService {

  async rsvp(eventId: string, userId: string, status: string) {
    try {
      const rsvp = await RSVP.findOne({ where: { eventId, userId } });
      if (rsvp) {
        await rsvp.update({ status });
      } else {
        await RSVP.create({ eventId, userId, status });
      }
    } catch (error: any) {
      throw new Error(`Failed to RSVP: ${error.message}`);
    }
  }

  async getRsvps(eventId: string) {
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

  async getRsvpCount(eventId: number): Promise<{ [key: string]: number }> {
    try {
      const rsvpCounts = await RSVP.findAll({
        where: { eventId },
        attributes: ['status', [RSVP.sequelize!.fn('COUNT', RSVP.sequelize!.col('status')), 'count']],
        group: ['status']
      });

      const countObject: { [key: string]: number } = {};
      rsvpCounts.forEach((rsvp: any) => {
        countObject[rsvp.status] = parseInt(rsvp.get('count'));
      });

      return countObject;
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
}


export const rsvpService = new RsvpService();