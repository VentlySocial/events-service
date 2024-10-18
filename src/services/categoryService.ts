import { Category } from '../models/category';
export class CategoryService {

    private categoryUuidCache: { [key: string]: Category } = {};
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
    public async getCategory (uuid: string) {
        try {
            if (this.categoryUuidCache[uuid]) {
                return this.categoryUuidCache[uuid];
            } else {
                const category = await Category.findOne({ where: { uuid } });
                if (category) {
                    this.categoryUuidCache[uuid] = category;
                }
                return category;
            }
        } catch (error) {
            console.error('Error fetching category:', error);
            throw new Error('Failed to fetch category');
        }
    }
};

export const categoryService = new CategoryService();
