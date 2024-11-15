import { Request, Response, NextFunction } from 'express';
import { Event } from '../models/event'; // Adjust the import path as necessary
import { EventCohostInvite } from '../models/eventCohostInvite'; // Adjust the import path as necessary
import { AuthenticatedRequest } from './auth';
import { EventCohost } from '../models/eventCohost';
import userService from '../services/userService';
import eventCohostService from '../services/eventCohostService';
import { eventService } from '../services/eventService';

export const checkCohostPermission = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const eventUuid = req.params.uuid;
        const eventId = await eventService.getEventIdByUuid(eventUuid);
        const userId = req.user?.uuid;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        if (req.roles && req.roles.includes(1)) {
            return next();
        }

        if (await eventCohostService.isUserCohost(eventId, userId)) {
            return next();
        }



        return res.status(403).json({ message: 'Unauthorized' });
    } catch (error) {
        console.error('Error in checkCohostPermission middleware:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
