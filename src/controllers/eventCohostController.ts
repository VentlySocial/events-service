import { AuthenticatedRequest } from '../middlewares/auth';
import { NextFunction, Response } from 'express';
import { EventCohostService } from '../services/eventCohostService';
import { EventCohostInviteService } from '../services/eventCohostInviteService';

const eventCohostService = new EventCohostService();
const eventCohostInviteService = new EventCohostInviteService();

export const addCohost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId, userId, organizationId } = req.body;
    try {
        const cohost = await eventCohostService.addCohost(eventId, userId, organizationId);
        res.status(201).json(cohost);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getCohostsByEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId } = req.params;
    try {
        const cohosts = await eventCohostService.getCohostsByEvent(parseInt(eventId));
        res.status(200).json(cohosts);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const removeCohost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { cohostId } = req.params;
    try {
        await eventCohostService.removeCohost(parseInt(cohostId));
        res.status(200).json({ message: 'Cohost removed successfully' });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const createInvite = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId, userId } = req.body;
    try {
        const invite = await eventCohostInviteService.createInvite(eventId, userId);
        res.status(201).json(invite);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getInvitesByEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { eventId } = req.params;
    try {
        const invites = await eventCohostInviteService.getInvitesByEvent(parseInt(eventId));
        res.status(200).json(invites);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getInvitesByUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { userId } = req.params;
    try {
        const invites = await eventCohostInviteService.getInvitesByUser(userId);
        res.status(200).json(invites);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const removeInvite = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { inviteId } = req.params;
    try {
        await eventCohostInviteService.removeInvite(parseInt(inviteId));
        res.status(200).json({ message: 'Invite removed successfully' });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
