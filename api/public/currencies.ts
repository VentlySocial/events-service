import { Express, Response, Request, NextFunction } from 'express';
import { eventService } from '../services/eventService';

module.exports = function (app: Express) {

    app.get('/currencies', async (req: Request, res: Response, next: NextFunction) => {
        try {
            const currencies = await eventService.getCurrencies();
            res.status(200).json(currencies);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

};
