import { citiesService } from "../services/citiesService";
import moment from "moment";

export async function convertToCityDateTime(utcDateTime: Date, cityId: number) {

    if (cityId === -1) {
        return utcDateTime;
    }

    const city = await citiesService.getCityById(cityId);
    if (!city) {
        console.error(`City with id ${cityId} not found`);
        return utcDateTime;
    }
    const cityTimeZoneOffset = city.timezone;
    const cityDateTime = moment.utc(utcDateTime).add(cityTimeZoneOffset, 'hours').toDate();
    return cityDateTime;
}

export async function convertToUtcDateTime(cityDateTime: Date, cityId: number) {

    if (cityId === -1) {
        return cityDateTime;
    }

    const city = await citiesService.getCityById(cityId);
    if (!city) {
        console.error(`City with id ${cityId} not found`);
        return cityDateTime;
    }
    const cityTimeZoneOffset = city.timezone;
    const utcDateTime = moment.utc(cityDateTime).subtract(cityTimeZoneOffset, 'hours').toDate();
    return utcDateTime;
}