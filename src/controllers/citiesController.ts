import { Request, Response } from 'express';
import { citiesService } from '../services/citiesService';
import { QueryStringParser, QueryValueType } from '../utils/queryStringParser';
import { Point } from '../models/point';
export class CitiesController {


  


  async getCityById(req: Request, res: Response) {
    try {
      const uuid = req.params.uuid;

      if (uuid && uuid === 'default') {
        return this.getDefaultCity(req, res);
      }

      const city = await citiesService.getCityByUuid(uuid);
      if (city) {
        res.json({
          uuid: city.uuid,
          name: city.name,
          timezone: city.timezone,
          photoHeaderId: city.headerPhotoId,
          description: city.description
        });
      } else {
        res.status(404).json({ error: 'No supported city found.' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve city' });
    }
  }

  async getDefaultCity(req: Request, res: Response) {
    try {
      const city = await citiesService.getDefaultCity();
      if (city) {
        res.json({
          uuid: city.uuid,
          name: city.name,
          timezone: city.timezone,
          photoHeaderId: city.headerPhotoId,
          description: city.description
        });
      }
    }
    catch (error) {
      res.status(500).json({ error: 'Failed to retrieve city' });
    }
  }

  async isWithinCity(req: Request, res: Response) {
    try {
      const queryStringParser = new QueryStringParser(req.query);
      const latitude = queryStringParser.getAs('latitude', QueryValueType.NUMBER);
      const longitude = queryStringParser.getAs('longitude', QueryValueType.NUMBER);

      if (!latitude || !longitude) {
        return res.status(400).json({ error: 'Latitude and longitude are required' });
      }

      const point = {
        type: 'Point',
        coordinates: [longitude, latitude]
      } as Point;

      const city = await citiesService.getCityByLocation(point);
      if (city)
      {
        res.status(200).json({cityId: city.id});
      }
      else
      {
        res.status(404).json({error: 'Not within a supported city.'});
      }
      
    } catch (error) {
      console.error('Error in isWithinCity:', error);
      res.status(500).json({ error: 'Failed to check if location is within city' });
    }
  }

  
  async getCity(req: Request, res: Response) {
    try {

      const queryStringParser = new QueryStringParser(req.query);
      const latitude = queryStringParser.getAs('latitude', QueryValueType.NUMBER);
      const longitude = queryStringParser.getAs('longitude', QueryValueType.NUMBER);


      if (latitude || longitude) {
        const point = {
          type: 'Point',
          coordinates: [longitude, latitude]
        } as Point;
        const city = await citiesService.getCityByLocation(point);
        if (city) {
          res.json({
            uuid: city.uuid,
            name: city.name,
            timezone: city.timezone,
            headerPhotoId: city.headerPhotoId,
            description: city.description
          });
        } else {
          res.status(404).json({ error: 'Not within a supported city.' });
        };
      } else {
        const uuid = req.params.uuid;
        if (uuid) {
          const city = await citiesService.getCityByUuid(uuid);
          if (city) {
            res.json({
              uuid: city.uuid,
              name: city.name,
              timezone: city.timezone
            });
          } else {
            res.status(404).json({ error: 'City not found' });
          }
        } else {
          const limit = queryStringParser.getAsWithDefault('limit', QueryValueType.NUMBER, 10);
          const offset = queryStringParser.getAsWithDefault('offset', QueryValueType.NUMBER, 0);
          const cities = await citiesService.getAllCities(
            limit, offset
          );
          res.status(200).json(cities.map(city => {
            return {
              uuid: city.uuid,
              name: city.name,
              timezone: city.timezone,
              photoHeaderId: city.headerPhotoId,
              description: city.description
            }
          }));
        }
      }


    } catch (error) {
      console.error(error);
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
      return cities.map(city => {
        return {
          uuid: city.uuid,
          name: city.name,
          timezone: city.timezone,
          photoHeaderId: city.headerPhotoId,
          description: city.description
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve cities' });
    }
  }

}

export const citiesController = new CitiesController();