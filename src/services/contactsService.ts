import { transformToSimpleUser, User } from '../models/user';
import { Event } from '../models/event';
import { Invitation } from '../models/invitation';
import { Op } from 'sequelize';
import { eventService } from './eventService';
import { eventsListingService, PastEventFilter } from './eventsListingService';
import { rsvpService } from './rsvpService';
import { ContactList } from '../models/contactList';
import userService from './userService';
import { SimpleUser } from '../models/simpleUser';
class ContactsService {

    async getContacts(userId?: string, organizationId?: string): Promise<SimpleUser[]> {

        const contactIds: string[] = [];
        const contacts: SimpleUser[] = [];      

        const myEvents = await eventsListingService.getEventsUserOrOrganizationIsCoHostOrOrganizerOf(100, 0, PastEventFilter.PAST, false, userId, organizationId);
        for (const evt of myEvents) {
            const rsvps = await rsvpService.getRsvps(evt.id);
            for (const rsvp of rsvps) {
                if (rsvp.userId && !contactIds.includes(rsvp.userId)) {
                    contactIds.push(rsvp.userId);
                }
            }
        }

        return await userService.getUsers(contactIds);
    }

}

export const contactsService = new ContactsService();
