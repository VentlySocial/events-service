import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { eventsListingService, EventsListingService } from '../services/eventsListingService';
import Event, { translateEvents } from '../models/event';
import { citiesService } from '../services/citiesService';
import { QueryStringParser, QueryValueType } from '../utils/queryStringParser';
import { eventService } from '../services/eventService';

export const getEvents = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {

    try {

        const queryString = new QueryStringParser(req.query);
        const cityUuId = queryString.getAsOrUndefined<string>('cityId', QueryValueType.STRING);

        let cityId = undefined
        if (cityUuId) {
            const city = await citiesService.getCityByUuid(cityUuId);
            if (city) {
                cityId = city.id;
            }
        }

        const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
        const attending = queryString.getAs<boolean>('attending', QueryValueType.BOOLEAN);
        const hosting = queryString.getAs<boolean>('hosting', QueryValueType.BOOLEAN);
        const categoryId = queryString.getAsOrUndefined<number>('categoryId', QueryValueType.NUMBER);
        const keyword = queryString.getAsOrUndefined<string>('keyword', QueryValueType.STRING);
        const past = queryString.getAs<boolean>('past', QueryValueType.BOOLEAN);
    
        let events: Event[] 
        const userId = req.user?.uuid;

        if (hosting) {
            events = await eventsListingService.getEventsUserIsCoHostOrOrganizerOf(userId!, limit, offset, past);
        }
        else if (attending) {
            events = await eventsListingService.getEventsUserRSVPedTo(userId!, limit, offset, past, keyword, categoryId, cityId);
        } else {
            events = await eventsListingService.getPublicEvents(limit, offset, past, keyword, categoryId, cityId);
        }

        const eventMap = await Promise.all(events.map(async (event) => {
            return await eventService.getEvent(event.id)
        }));
        if(eventMap && eventMap.length > 0) {
            const filteredEvents = eventMap.filter((event): event is Event => event !== null);
            res.status(200).json(await translateEvents(filteredEvents, userId));
        } else {
            res.status(200).json([]);
        }   

    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};