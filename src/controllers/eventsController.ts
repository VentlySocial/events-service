import { Express, Response, NextFunction } from 'express';
import { eventService } from '../services/eventService';
import { AuthenticatedRequest } from '../middlewares/auth';
import { Event, translateEvent } from '../models/event';
import { NewEvent } from '../models/newEvent';
import { EventCreatedNotification, NotificationQueueEntryTypes, NotificationQueueEntry } from '../models/notificationQueueEntry';
import { notificationsService } from '../services/notificationsService';
import { ShortUrlEncoder } from '../utils/shortUrls';
import { citiesService } from '../services/citiesService';


export const createEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const newEvent = req.body as NewEvent;

        const closestCity = await citiesService.getCityByLocation(newEvent.location);
        if (closestCity) {
            newEvent.cityId = closestCity.uuid;
        }

        const createdEvent = await eventService.createEvent(newEvent, req.user!.uuid, req.user!.isAdmin);

        const userUuid = req.user?.uuid;

        const notification: EventCreatedNotification = {
            eventId: createdEvent.uuid,
            eventName: createdEvent.name,
            creatorUserId: createdEvent.userId
        };

        if (createdEvent.organizationId) {
            notification.creatorOrganizationId = createdEvent.organizationId;
        }

        const notificationQueueEntry: NotificationQueueEntry = {
            type: NotificationQueueEntryTypes.EVENT_CREATED,
            notification: notification
        };

        notificationsService.createNotificationQueueEntry(notificationQueueEntry);

        res.status(201).json(await translateEvent(createdEvent, userUuid));
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const getEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        const eventId = await eventService.getEventIdByUuid(uuid);
        if (!eventId) {
            res.status(404).json({ message: 'Event not found' });
        }
        const event = await eventService.getEvent(eventId);
        if (!event) {
            res.status(404).json({ message: 'Event not found' });
        }
        res.status(200).json(await translateEvent(event!, req.user?.uuid));
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const getEventByShortUrl = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { shorturl } = req.params;
    try {
        const eventId = ShortUrlEncoder.decode(shorturl);
        const event = await eventService.getEvent(eventId);
        if (!event) {
            res.status(404).json({ message: 'Event not found' });
        } else {
        res.status(200).json(await translateEvent(event!, req.user?.uuid));
        }
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const updateEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    
    try {
        const { uuid } = req.params;
        const newEvent = req.body as NewEvent;

        const event = await eventService.updateEvent((await eventService.getEventIdByUuid(uuid))!, newEvent);
        res.status(200).json(await translateEvent(event, req.user?.uuid));
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const deleteEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        await eventService.deleteEvent((await eventService.getEventIdByUuid(uuid))!);
        res.status(204).send();
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};