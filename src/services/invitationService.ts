import { Invitation } from '../models/invitation';
import { User } from '../models/user';
import { normalizePhoneNumber } from '../utils/phoneNumber';
import userService from './userService';

export class InvitationService {
    async createInvitationByEmailAndPhoneNumber(eventId: number, inviterId: string, phoneNumber?: string, firstName?: string, lastName?: string, email?: string) {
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
                email: email,
                phone_number: phoneNumber,
                first_name: firstName,
                last_name: lastName
            });

            return invitation;
        } catch (error: any) {
            throw new Error(`Failed to create invitation: ${error.message}`);
        }
    }

        async createInvitationByUserId(eventId: number, inviterId: string, inviteeId: string) {
        try {
            const invitee = await userService.getUser(inviteeId);
            if (!invitee) {
                throw new Error('Invitee not found');
            }

            const invitation = await Invitation.create({
                event_id: eventId,
                inviter_id: inviterId,
                invitee_id: invitee!.uuid,
                first_name: invitee!.firstName,
                last_name: invitee!.lastName,
                phone_number: invitee!.phoneNumber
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
