import express, { Express } from 'express';
import { citiesController } from '../controllers/citiesController';

export default function (app: Express) {
    app.get('/cities/default', citiesController.getDefaultCity);
    app.get('/cities/:uuid', citiesController.getCityById);
    app.get('/cities', citiesController.getCity);
    

}