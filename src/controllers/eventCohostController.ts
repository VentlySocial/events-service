import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { EventCohostService } from '../services/eventCohostService';
import { EventCohostInviteService } from '../services/eventCohostInviteService';
import { eventService } from '../services/eventService';
import userService from '../services/userService';
import { organizationService } from '../services/organizationService';
const eventCohostService = new EventCohostService();
const eventCohostInviteService = new EventCohostInviteService();

export const getCohostsByEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;

    const id = await eventService.getEventIdByUuid(uuid)

    try {
        const cohosts = await eventCohostService.getCohostsByEvent(id);
        const cohostsData = await Promise.all(cohosts.map(async cohost => {
            if(cohost.userId) {
                const user = await userService.getUser(cohost.userId);
                return {
                    isOrganization: false,
                    isUser: true,
                    ...user
                }
            } else if(cohost.organizationId) {
                const organization = await organizationService.getOrganization(cohost.organizationId);  
                return {
                    isOrganization: true,
                    isUser: false,
                    ...organization
                }
            }
        }));
        res.status(200).json(cohostsData);
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const removeCohost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { cohostId, eventUuid } = req.params;
    try {
        const eventId = await eventService.getEventIdByUuid(eventUuid);

        await eventCohostService.removeCohost(eventId, cohostId);
        res.status(200).json({ message: 'Cohost removed successfully' });
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const createInvite = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;

    const eventId = await eventService.getEventIdByUuid(uuid);

    const { userId } = req.body;
    try {
        const invite = await eventCohostInviteService.createInvite(eventId, userId);
        res.status(201).json(invite);
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const removeInvite = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { inviteId } = req.params;
    try {
        await eventCohostInviteService.removeInvite(parseInt(inviteId));
        res.status(200).json({ message: 'Invite removed successfully' });
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};

export const respondToCohostInvite = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { uuid } = req.params;
    const { status } = req.body;
    try {
        await eventCohostInviteService.respondToInvite(uuid, req.user!.uuid, status == 'accepted');
        res.status(200).json({ message: 'Invite response updated successfully' });
    } catch (error: any) {
        console.error(error);
        res.status(400).json({ message: error.message });
    }
};
