import { RSVPStatus } from '../models/rsvp';
import { RsvpRequest } from '../models/rsvpRequest'; // Adjust the path as necessary
import { rsvpService } from './rsvpService';
class RsvpRequestService {

    async createRsvpRequest(eventId: number, userId: string): Promise<RsvpRequest> {
        try {
            const rsvpRequest = await RsvpRequest.create({
                eventId,
                userId
            });
            return rsvpRequest;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getRsvpRequestsByEvent(eventId: number): Promise<RsvpRequest[]> {
        try {
            const rsvpRequests = await RsvpRequest.findAll({
                where: { eventId }
            });
            return rsvpRequests;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async getRsvpRequestsByUser(userId: string): Promise<RsvpRequest[]> {
        try {
            const rsvpRequests = await RsvpRequest.findAll({
                where: { userId }
            });
            return rsvpRequests;
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async removeRsvpRequest(eventId: number, userId: string): Promise<void> {
        try {
            const rsvpRequest = await RsvpRequest.findOne({
                where: { eventId, userId }
            });
            if (!rsvpRequest) {
                throw new Error('RSVP Request not found');
            }
            await rsvpRequest.destroy();
        } catch (error: any) {
            throw new Error(error.message);
        }
    }

    async respondToRsvpRequest(eventId: number, userId: string, accepted: boolean) {
        try {
            // Remove the RSVP request
            await rsvpRequestService.removeRsvpRequest(eventId, userId);

            if (accepted) {
                // If accepted, create an RSVP
                await rsvpService.rsvp(eventId, userId, RSVPStatus.GOING);
            }
        } catch (error: any) {
            throw new Error(`Failed to respond to RSVP request: ${error.message}`);
        }
    }
}

export const rsvpRequestService = new RsvpRequestService();