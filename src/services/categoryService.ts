import { Category } from '../models/category';
export class CategoryService {

    private categoryCache: Category[] = [];

    public async getAllCategories() {
        try {

            if (this.categoryCache.length === 0) {
                const categories = await Category.findAll();
                this.categoryCache = categories;
            }

            return this.categoryCache;
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw new Error('Failed to fetch categories');
        }
    }
}

export default new CategoryService();