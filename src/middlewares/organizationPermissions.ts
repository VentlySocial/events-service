import { AuthenticatedRequest } from './auth';
import userService from '../services/userService';
import { Response, NextFunction } from 'express';

export const checkOrganizationPermission = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const organizationUuid = req.params.uuid;
        const userId = req.user?.uuid;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const organizationIds = await userService.getUserOrganizationIds(userId);

        if (organizationIds.includes(organizationUuid)) {
            return next();
        }

        return res.status(403).json({ message: 'Unauthorized' });
    } catch (error) {
        console.error('Error in checkCohostPermission middleware:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
