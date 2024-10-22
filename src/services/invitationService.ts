import { Invitation } from '../models/invitation';
import { User } from '../models/user';
import { normalizePhoneNumber } from '../utils/phoneNumber';
import userService from './userService';

export class InvitationService {
    async createInvitation(eventId: number, inviterId: string, phoneNumber?: string, email?: string, firstName?: string, lastName?: string) {
        try {
            let invitee: User | null = null;
            if (phoneNumber) {

                const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);

                invitee = await userService.getUserByPhoneNumber(normalizedPhoneNumber);
                if (!invitee) {
                    invitee = await userService.createUserForPhoneNumber(normalizedPhoneNumber, firstName, lastName);
                }
            }

            const invitation = await Invitation.create({
                event_id: eventId,
                inviter_id: inviterId,
                invitee_id: invitee!.uuid,
                email: email
            });

            return invitation;
        } catch (error: any) {
            throw new Error(`Failed to create invitation: ${error.message}`);
        }
    }

    async deleteInvitation(id: number) {
        try {
            const invitation = await Invitation.findByPk(id);
            if (!invitation) {
                throw new Error('Invitation not found');
            }
            await invitation.destroy();
            return { message: 'Invitation deleted successfully' };
        } catch (error: any) {
            throw new Error(`Failed to delete invitation: ${error.message}`);
        }
    }

    async getInvitations(eventId: number) {
        const invitations = await Invitation.findAll({ where: { event_id: eventId } });
        return invitations;
    }
}

export const invitationService = new InvitationService();
