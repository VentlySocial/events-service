import { Response, Request, NextFunction } from 'express';
import { ticketTierService } from '../services/ticketTierService';

export const getCurrencies = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const currencies = await ticketTierService.getCurrencies();
        res.status(200).json(currencies);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
