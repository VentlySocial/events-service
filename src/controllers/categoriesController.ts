import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/categoryService';


export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const categories = await categoryService.getAllCategories();
        res.status(200).json(categories.map(category => {
            return {
                id: category.id,
                label: category.label,
                emoji: category.emoji
            }
        }));
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching categories', error: error.message });
    }
};


export const getCategory = async (req: Request, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    try {
        const category = await categoryService.getCategory(uuid);
        if(category) {
            res.status(200).json(
                {
                       id: category.id,
                       label: category.label,
                       emoji: category.emoji
                   }
               );
        }
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching category', error: error.message });
    }
};
