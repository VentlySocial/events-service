import { Express, Response, NextFunction } from 'express';
import { MiddlewareRequest } from '../utils/authentication';
import { priceService } from '../services/priceService';

export default function (app: Express) {

    app.post('/prices', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
        try {
            const newPrice = await priceService.createPrice(req.body);
            res.status(201).json(newPrice);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.get('/prices', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
        const userId = req.user.id;
        try {
            const prices = await priceService.getPrices(userId);
            res.status(200).json(prices);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.delete('/prices/:id', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
        const { id } = req.params;
        try {
            const result = await priceService.deletePrice(id);
            res.status(200).json({ message: 'Price deleted successfully', result });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });

    app.get('/currencies', async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
        try {
            const currencies = await priceService.getCurrencies();
            res.status(200).json(currencies);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    });
}
