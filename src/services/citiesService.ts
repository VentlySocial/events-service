import { Op, Sequelize } from 'sequelize';
import { City } from '../models/city';
import { Point } from '../models/point';
import sequelize from '../config/db';


export class CitiesService {

    private cityCache: { [key: number]: City } = {};
    private cityUuidCache: { [key: string]: City } = {};

    private readonly DEFAULT_CITY_UUID = '550e8400-e29b-41d4-a716-446655440000';

    async resetCache(): Promise<void> {
        this.cityCache = {};
        this.cityUuidCache = {};
    }

    async getCityByUuid(uuid: string): Promise<City | null> {
        if (this.cityUuidCache[uuid]) {
            return this.cityUuidCache[uuid];
        } else {
            const city = await City.findOne({ where: { uuid } });
            if (city) {
                this.cityUuidCache[uuid] = city;
            }
            return city;
        }
    }

    async getDefaultCity(): Promise<City | null> {
        return await this.getCityByUuid(this.DEFAULT_CITY_UUID);
    }

    async getCityById(id: number): Promise<City | null> {
        if (this.cityCache[id]) {
            return this.cityCache[id];
        } else {
            const city = await City.findByPk(id);
            if (city) {
                this.cityCache[id] = city;
            }
            return city;
        }
    }
    
    async getAllCities(limit: number = 10, offset: number = 0): Promise<City[]> {
        return await City.findAll({
            limit,
            offset,
            order: [['name', 'ASC']]
        });
    }

    async getCityByLocation(location: Point): Promise<City | null> {
        return await City.findOne({ 
            where: sequelize.fn('ST_Contains', sequelize.col('geo_bounds'), sequelize.fn('ST_GeomFromText', sequelize.literal(`'POINT(${location.coordinates[1]} ${location.coordinates[0]})'`), 4326))
        });
    }

}

export const citiesService = new CitiesService();
citiesService.resetCache()