import { Category } from '../models/category';
export class CategoryService  {
    private categoryUuidCache: { [key: string]: Category } = {};
    async getAllCategories () {
        try {
            return await Category.findAll();
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw new Error('Failed to fetch categories');
        }
    }
    async getCategory (uuid: string) {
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