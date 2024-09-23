import { Request, Response } from 'express';
import { citiesService } from '../services/citiesService';

export class CitiesController {

  async getCityById(req: Request, res: Response) {
    try {
      const city = await citiesService.getCityById(Number(req.params.id));
      if (city) {
        res.json(city);
      } else {
        res.status(404).json({ error: 'City not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve city' });
    }
  }

  async getAllCities(req: Request, res: Response) {
    try {
      const { limit, offset } = req.query;
      const cities = await citiesService.getAllCities(
        Number(limit) || 10,
        Number(offset) || 0
      );
      res.json(cities);
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve cities' });
    }
  }

}

export const citiesController = new CitiesController();