import { Event } from '../models/event'; // Adjust the path as necessary
import { RSVP } from '../models/rsvp';
import { Op } from 'sequelize'; // Add this import

class EventService {

  async getMyEvents(userId: number) {
    try {
      const events = await Event.findAll({
        where: {
          user_id: userId
        }
      });
      return events;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async getEvent(id: string) {
    try {
      const event = await Event.findByPk(id);
      return event;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async getUpcomingEvents() {
    try {
      const events = await Event.findAll({
        where: { start: { [Op.gte]: new Date() } },
        order: [['start', 'ASC']],
        limit: 10
      });
      return events;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async createEvent(eventData: any) {
    try {
      const newEvent = await Event.create(eventData);
      return newEvent;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async updateEvent(id: string, eventData: any) {
    try {
      const event = await Event.findByPk(id);
      if (!event) {
        throw new Error('Event not found');
      }
      await event.update(eventData);
      return event;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async deleteEvent(id: string) {
    try {
      const event = await Event.findByPk(id);
      if (!event) {
        throw new Error('Event not found');
      }
      await event.destroy();
      return { message: 'Event deleted' };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  async rsvpEvent(eventId: string, userId: number) {
    try {
      const event = await Event.findByPk(eventId);
      if (!event) {
        throw new Error('Event not found');
      }
      const rsvp = await RSVP.create({ event_id: eventId, user_id: userId });
      return { message: 'RSVP successful', rsvp };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }
}

const eventService = new EventService();
export { eventService };