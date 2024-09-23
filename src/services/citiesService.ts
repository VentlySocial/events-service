import { City } from '../models/city';
import { Op } from 'sequelize';

export class CitiesService {

    private cityCache: { [key: number]: City } = {};
    private cityUuidCache: { [key: string]: City } = {};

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

}

export const citiesService = new CitiesService();