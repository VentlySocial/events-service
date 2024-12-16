import { eventService } from './eventService';
import userService from './userService';
import { SimpleUser } from '../models/simpleUser';
import eventCohostService from './eventCohostService';
import { organizationService } from './organizationService';
class ContactsService {

    async getContacts(eventId: number): Promise<SimpleUser[]> {

        const contactIds: string[] = [];
        const contacts: SimpleUser[] = [];      

        const event = await eventService.getEvent(eventId);
        if (!event) {
            throw new Error('Event not found');
        }

        if (event.userId) {
            const followers = await userService.getUserFollowers(event.userId);
            for (const follower of followers) {
                if (follower && follower.uuid) {
                    if (!contactIds.includes(follower.uuid)) {
                        contactIds.push(follower.uuid);
                        contacts.push(follower);
                    }
                }
            }
        }

        if (event.organizationId) {
            const followers = await organizationService.getOrganizationFollowers(event.organizationId);
            for (const follower of followers) {
                if (follower && follower.uuid) {
                    if (!contactIds.includes(follower.uuid)) {
                        contactIds.push(follower.uuid);
                        contacts.push(follower);
                    }
                }
            }
        }

        const cohosts = await eventCohostService.getCohostsByEvent(eventId);
        for (const cohost of cohosts) {
            if (cohost.userId && cohost.userId !== event.userId) {
                const followers = await userService.getUserFollowers(cohost.userId);
                for (const follower of followers) {
                    if (follower && follower.uuid) {
                        if (!contactIds.includes(follower.uuid)) {
                            contactIds.push(follower.uuid);
                            contacts.push(follower);
                        }
                    }
                }
            } else if (cohost.organizationId && event.organizationId && cohost.organizationId !== event.organizationId) {
                const followers = await organizationService.getOrganizationFollowers(cohost.organizationId);
                for (const follower of followers) {
                    if (follower && follower.uuid) {
                    if (!contactIds.includes(follower.uuid)) {
                        contactIds.push(follower.uuid);
                        contacts.push(follower);
                        }
                    }   
                }
            }
        }

        return contacts;
    }

}

export const contactsService = new ContactsService();
