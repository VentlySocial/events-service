import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { eventsListingService, EventsListingService, MaxDateFilter, PastEventFilter } from '../services/eventsListingService';
import Event, { translateEvent, translateEvents } from '../models/event';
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
        const attending = queryString.getAsWithDefault<boolean>('attending', QueryValueType.BOOLEAN, false);
        const hosting = queryString.getAsWithDefault<boolean>('hosting', QueryValueType.BOOLEAN, false);
        const categoryId = queryString.getAsOrUndefined<number>('categoryId', QueryValueType.NUMBER);
        const keyword = queryString.getAsOrUndefined<string>('keyword', QueryValueType.STRING);
        const past = queryString.getAsWithDefault<boolean>('past', QueryValueType.BOOLEAN, false);
        const latitude = queryString.getAsOrUndefined<number>('latitude', QueryValueType.NUMBER);
        const longitude = queryString.getAsOrUndefined<number>('longitude', QueryValueType.NUMBER);
        const organizationId = queryString.getAsOrUndefined<string>('organizationId', QueryValueType.STRING);
        const radius = queryString.getAsOrUndefined<number>('radius', QueryValueType.NUMBER);
        const maxDate = queryString.getAsOrUndefined<string>('maxDate', QueryValueType.STRING) as MaxDateFilter | undefined;

        if (maxDate && past) {
            throw new Error('Max date is not permitted when filtering by past');
        }

        if (maxDate && (hosting || attending || organizationId)) {
            throw new Error('Max date is not permitted when filtering by hosting, attending, or organization ID');
        }

        if (latitude && (!longitude || !radius)) {
            throw new Error('Longitude and radius are required when latitude is provided');
        }
        if (longitude && (!latitude || !radius)) {
            throw new Error('Latitude and radius are required when longitude is provided');
        }
        if (radius && (!latitude || !longitude)) {
            throw new Error('Latitude and longitude are required when radius is provided');
        }
        if (attending && hosting) {
            throw new Error('Cannot filter by both attending and hosting');
        }
        if (limit && limit > 100) {
            throw new Error('Limit cannot be greater than 100');
        }
        if (keyword && keyword.length < 3) {
            throw new Error('Keyword must be at least 3 characters long');
        }
        if (hosting || attending) {
            if (latitude || longitude || radius) {
                throw new Error('Latitude, longitude, and radius are not permitted when filtering by attending or hosting');
            }
        }

        if (organizationId && (hosting || attending || latitude || longitude || radius || keyword)) {
            throw new Error('Organization ID is not permitted when filtering by hosting, attending, latitude, longitude, radius, or keyword');
        }

        if (hosting || attending) {
            if (!req.user) {
                throw new Error('Must be logged in to filter by hosting or attending');
            }
        }
    
        let events: Event[] 

        if (hosting) {
            events = await eventsListingService.getEventsUserOrOrganizationIsCoHostOrOrganizerOf(limit, offset, past === true ? PastEventFilter.PAST : PastEventFilter.FUTURE, false, req.user?.uuid);
        }
        else if (attending) {
            events = await eventsListingService.getEventsUserRSVPedTo(req.user!.uuid, limit, offset, past, keyword, categoryId, cityId);
        } else if (organizationId) {
            events = await eventsListingService.getEventsUserOrOrganizationIsCoHostOrOrganizerOf(limit, offset, past === true ? PastEventFilter.PAST : PastEventFilter.FUTURE, false, undefined, organizationId);
        } else {
            events = await eventsListingService.getPublicEvents(limit, offset, past, keyword, categoryId, cityId, latitude, longitude, radius, maxDate);
        }

        if(events && events.length > 0) {
            const filteredEvents = events.filter((event): event is Event => event !== null);
            res.status(200).json(await translateEvents(filteredEvents));
        } else {
            res.status(200).json([]);
        }   

    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const getPublicEventsForUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const { uuid } = req.params;
        const queryString = new QueryStringParser(req.query);
        const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
        const events = await eventsListingService.getEventsUserOrOrganizationIsCoHostOrOrganizerOf(limit, offset, PastEventFilter.ALL, true, uuid);
        res.status(200).json(await translateEvents(events));
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const getPublicEventsForOrganization = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const { uuid } = req.params;
        const queryString = new QueryStringParser(req.query);
        const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
        const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
        const events = await eventsListingService.getEventsUserOrOrganizationIsCoHostOrOrganizerOf(limit, offset, PastEventFilter.ALL, true, undefined, uuid);
        res.status(200).json(await translateEvents(events));
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};