import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { rsvpService } from '../services/rsvpService';
import { rsvpRequestService } from '../services/rsvpRequestService';
import { eventService } from '../services/eventService';
import { RSVPStatus } from '../models/rsvp';
import { RSVPType } from '../models/event';
import { ticketTierService } from '../services/ticketTierService';
import userService from '../services/userService';
import { transformToSimpleUser } from '../models/user';
import { notificationsService, VentlyNotificationActionType } from '../services/notificationsService';
import { NewRsvpRequestNotification, NotificationQueueEntry, NotificationQueueEntryTypes } from '../models/notificationQueueEntry';
import { organizationService } from '../services/organizationService';
import { QueryStringParser, QueryValueType } from '../utils/queryStringParser';
import eventCohostService from '../services/eventCohostService';
export const rsvp = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const eventUuid = req.params.uuid;
    const userUuid = req.user!.uuid;
    const { status, stripeTransactionId, ticketTierId } = req.body;

    var ttId;
    if (ticketTierId) {
        ttId = await ticketTierService.getTicketTierIdByUuid(ticketTierId)
    }

    try {
        const eventId = await eventService.getEventIdByUuid(eventUuid);
        if (!eventId) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await eventService.getEvent(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const cohosts = await eventCohostService.getCohostsByEvent(eventId);
        for (const cohost of cohosts) {
            if (cohost.userId) {
                try {
                    await userService.followUser(userUuid, cohost.userId);
                } catch (error: any) {
                    console.error(error);
                }
            }
            if (cohost.organizationId) {
                try {   
                    await organizationService.followOrganization(userUuid, cohost.organizationId);
                } catch (error: any) {
                    console.error(error);
                }
            }
        }
        
        if (event.rsvpType === RSVPType.OPEN) {
            if (!Object.values(RSVPStatus).includes(status)) {
                return res.status(400).json({ message: 'Invalid RSVP status' });
            }
        
            await rsvpService.rsvp(eventId, userUuid, status, ttId, stripeTransactionId);


            const notification: NotificationQueueEntry = {
                type: NotificationQueueEntryTypes.USER_RSVP,
                notification: {
                    eventId: eventUuid,
                    userId: userUuid,
                    name: req.user!.firstName + " " + req.user!.lastName
                }
            };
            notificationsService.createNotificationQueueEntry(notification);

            res.status(200).json({ message: 'RSVP successful' });
        } else if (event.rsvpType === RSVPType.REQUEST_TO_JOIN) {
            const newRsvpRequest = await rsvpRequestService.createRsvpRequest(eventId, userUuid);

            const notification: NotificationQueueEntry = {
                type: NotificationQueueEntryTypes.NEW_RSVP_REQUEST,
                notification: {
                    eventId: eventUuid,
                    userId: userUuid,
                    name: req.user!.firstName + " " + req.user!.lastName
                }
            };
            notificationsService.createNotificationQueueEntry(notification);

            res.status(200).json(newRsvpRequest);
        }
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const getRsvpsByEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const eventId  = req.params.uuid;
    const query = new QueryStringParser(req.query);
    const limit = query.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
    const offset = query.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
    try {
        const rsvps = await rsvpService.getRsvps(await eventService.getEventIdByUuid(eventId));

        if (req.user && req.user.uuid) {
            const followingStatuses = await userService.getBatchFollowingStatus(req.user!.uuid, rsvps.map(rsvp => rsvp.userId));

            const response = await Promise.all(rsvps.slice(offset, offset + limit).map(async (rsvp) => {
                const user = await userService.getUser(rsvp.userId);
                const transformedUser = transformToSimpleUser(user);
                return {
                    ...transformedUser,
                    isFollowing: followingStatuses.find(status => status.id === rsvp.userId)?.isFollowing
                };
            }));
            res.status(200).json(response);
        } else {
            const response = await Promise.all(rsvps.slice(offset, offset + limit).map(async (rsvp) => {
                const user = await userService.getUser(rsvp.userId);
                const transformedUser = transformToSimpleUser(user);
                return {
                    ...transformedUser,
                    isFollowing: false
                };
            }));
            res.status(200).json(response);
        }
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};  
