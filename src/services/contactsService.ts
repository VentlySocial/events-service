import { transformToSimpleUser, User } from '../models/user';
import { Event } from '../models/event';
import { Invitation } from '../models/invitation';
import { Op } from 'sequelize';
import { eventService } from './eventService';
import { eventsListingService, PastEventFilter } from './eventsListingService';
import { rsvpService } from './rsvpService';
import { ContactList } from '../models/contactList';
import userService from './userService';

class ContactsService {

    async getContacts(userId?: string, organizationId?: string): Promise<ContactList[]> {

        const myEvents = await eventsListingService.getEventsUserOrOrganizationIsCoHostOrOrganizerOf(100, 0, PastEventFilter.PAST, false, userId, organizationId);
        var results = await Promise.all(myEvents.map(async (evt) => {
            const attendees = await Promise.all((await rsvpService.getRsvps(evt.id)).map(async (rsvp) => {
                try {
                    const user = await userService.getUser(rsvp.userId);
                    return transformToSimpleUser(user);
                } catch (error) {
                    console.error(`Failed to get user ${rsvp.userId}:`, error);
                    return null;
                }
            }));

            // Filter out null values and cast to SimpleUser[]
            const validAttendees = attendees.filter((attendee): attendee is NonNullable<typeof attendee> => attendee !== null);

            return {
                id: evt.uuid,
                name: evt.name,
                attendees: validAttendees
            };
        }));

        results = results.filter((result) => result.attendees.length > 0);

        if (results.length > 0) {
            return results;
        }

        return [];
    }

}

export const contactsService = new ContactsService();
