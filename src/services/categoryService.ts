import { Category } from '../models/category';
export class CategoryService {

    private allCategoryCache: Category[] = [];
    private categoryCache: Map<number, Category> = new Map();

    public async getAllCategories() {
        try {

            if (this.allCategoryCache.length === 0) {
                const categories = await Category.findAll();
                this.allCategoryCache = categories;
            }

            return this.allCategoryCache;
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw new Error('Failed to fetch categories');
        }
    }

    public async getCategory(id: number) {
        var category = this.categoryCache.get(id);
        if (!category) {
            var cat = await Category.findByPk(id);
            if (cat) {
                this.categoryCache.set(id, cat);
            }
            return cat;
        }
        return category;
    }
};

export const categoryService = new CategoryService();
