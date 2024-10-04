import { Request, Response } from 'express';
import { citiesService } from '../services/citiesService';
import { QueryStringParser, QueryValueType } from '../utils/queryStringParser';

export class CitiesController {

  async getCityById(req: Request, res: Response) {
    try {
      const city = await citiesService.getCityByUuid(req.params.uuid);
      if (city) {
        res.json({
          uuid: city.uuid,
          name: city.name,
          timezone: city.timezone,
          geo_bounds: city.geo_bounds
        });
      } else {
        res.status(404).json({ error: 'City not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve city' });
    }
  }

  async getAllCities(req: Request, res: Response) {
    try {
      const queryStringParser = new QueryStringParser(req.query);
      const limit = queryStringParser.getAsWithDefault('limit', QueryValueType.NUMBER, 10);
      const offset = queryStringParser.getAsWithDefault('offset', QueryValueType.NUMBER, 0);
      const cities = await citiesService.getAllCities(
        limit, offset
      );
      res.json(cities.map(city => {
        return {
          uuid: city.uuid,
          name: city.name,
          timezone: city.timezone,
          geo_bounds: city.geo_bounds
        }
      }));
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve cities' });
    }
  }

}

export const citiesController = new CitiesController();