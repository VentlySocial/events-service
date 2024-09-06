import { Price } from '../models/price';
import { Currency } from '../models/currency';

class PriceService {
    async createPrice(priceData: any) {
        try {
            const newPrice = await Price.create(priceData);
            return newPrice;
        } catch (error: any) {
            throw new Error(`Error creating price: ${error.message}`);
        }
    }

    async getPrices(userId: number) {
        try {
            const price = await Price.findAll({
                where: {
                    user_id: userId
                }
            });
            return price;
        } catch (error: any) {
            throw new Error(`Error fetching price: ${error.message}`);
        }
    }

    async deletePrice(priceId: number) {
        try {
            const result = await Price.destroy({
                where: {
                    id: priceId
                }
            });
            return result;
        } catch (error: any) {
            throw new Error(`Error deleting price: ${error.message}`);
        }
    }

    async getCurrencies() {
        try {
            const currencies = await Currency.findAll({});
            return currencies;
        } catch (error: any) {
            throw new Error(`Error fetching currency: ${error.message}`);
        }
    }
}

export const priceService = new PriceService();
