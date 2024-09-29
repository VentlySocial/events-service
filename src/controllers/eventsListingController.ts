import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { eventsListingService, EventsListingService } from '../services/eventsListingService';
import { translateEvents } from '../models/event';

export const getEvents = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { cityId, limit, offset, attending, hosting, categoryId, keyword } = req.params;
    const userId = req.user?.uuid;
    try {

        if (hosting) {
            const past = req.query.past === 'true';
            const events = await eventsListingService.getEventsUserIsCoHostOrOrganizerOf(userId!, parseInt(limit), parseInt(offset), past);
            res.status(200).json(translateEvents(events, userId));
        }
        else if (attending) {
            const past = req.query.past === 'true';
            const events = await eventsListingService.getEventsUserRSVPedTo(userId!, parseInt(limit), parseInt(offset), past, keyword, parseInt(categoryId), parseInt(cityId));
            res.status(200).json(translateEvents(events, userId));
        }

    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};