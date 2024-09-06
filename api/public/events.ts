import { Express, Response, NextFunction } from 'express';
import { MiddlewareRequest } from '../utils/authentication';
import { eventService } from '../services/eventService';

export default function (app: Express) {


    app.post('/events', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {

        try {
            const newEvent = await eventService.createEvent(req.body);
            res.status(201).json(newEvent);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.put('/events/:id', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {

        const { id } = req.params;
        try {
            const event = await eventService.updateEvent(id, req.body);
            res.status(200).json(event);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });
};