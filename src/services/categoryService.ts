import { Category } from '../models/category';
export const categoryService = {
    getAllCategories: async () => {
        try {
            return await Category.findAll();
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw new Error('Failed to fetch categories');
        }
    }
};
