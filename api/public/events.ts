import { Express, Response, NextFunction } from 'express';
import { MiddlewareRequest } from '../utils/authentication';
import { eventService } from '../services/eventService';
import { uuids } from '../utils/uuids';

module.exports = function (app: Express) {


    app.post('/events', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {

        try {
            const newEvent = await eventService.createEvent(req.body);
            res.status(201).json(newEvent);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.put('/events/:uuid', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {

        const { uuid } = req.params;
        try {
            const event = await eventService.updateEvent((await uuids.lookupEventIdForUUID(uuid))!, req.body);
            res.status(200).json(event);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.post('/events/:uud/ticket-tiers', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
        const { uuid } = req.params;
        try {
            const newPrice = await eventService.createTicketTier(req.body);
            res.status(201).json(newPrice);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.get('/events/:uuid/ticket-tiers', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {

        const { uuid } = req.params;

        try {
            const prices = await eventService.getTicketTiers((await uuids.lookupEventIdForUUID(uuid))!);
            res.status(200).json(prices);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.delete('/events/:uuid/ticket-tiers/:id', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
        const { id } = req.params;
        try {
            const result = await eventService.deleteTicketTier(parseInt(id));
            res.status(200).json({ message: 'Price deleted successfully', result });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });
};