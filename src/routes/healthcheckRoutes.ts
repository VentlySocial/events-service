// Start of Selection
import { Express, Request, Response } from 'express';

export const getHealthcheck = (req: Request, res: Response) => {
    try {
        res.status(200).json({ status: 'OK' });
    } catch (error) {
        res.status(500).json({ status: 'Error', message: 'Healthcheck failed' });
    }
};

export default function (app: Express) {
    app.get('/healthcheck', getHealthcheck);
}