
import { Express } from 'express';
import { getCurrencies } from '../controllers/currenciesController';

export default function (app: Express) {
    app.get('/currencies', getCurrencies);
}
