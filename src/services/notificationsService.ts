import axios from 'axios';
import services from '../config/services';
import { NotificationQueueEntry } from '../models/notificationQueueEntry';
import systemAuthToken from '../utils/systemAuthToken';
import { SMSQueueEntry } from '../models/smsQueueEntry';

export enum VentlyNotificationActionType {
    NEW_FOLLOW = 1,
    NEW_RSVP = 2,
    NEW_RSVP_REQUEST = 3,
    RSVP_REQUEST_ACCEPTED = 4,
    RSVP_REQUEST_REJECTED = 5,
    EVENT_UPDATED = 6,
    FOLLOWER_EVENT_CREATED = 8,
    FOLLOWER_RSVP = 9,
    GENERAL_MESSAGE = 10,
    INVITATION = 11,
    EVENT_COHOST_INVITE = 12
}

export class NotificationsService {
    private notificationsServiceUrl: string;

    constructor() {
        this.notificationsServiceUrl = services.notificationsServiceUrl;
    }

    async sendNotification(userId: string, message: string, actionType: VentlyNotificationActionType, actionEntityId?: string, secondaryActionEntityId?: string) {
        try {
            const notification = {
                userId,
                message,
                actionTypeId: actionType,
                actionEntityId,
                secondaryActionEntityId
            };
            await axios.post(`${this.notificationsServiceUrl}/internal/notifications`, notification, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    async createNotificationQueueEntry(notification: NotificationQueueEntry) {
        try {
            await axios.post(`${this.notificationsServiceUrl}/internal/queues/notifications`, notification, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
        } catch (error) {
            console.error(error);
        }
    }    

    async createSMSQueueEntry(notification: SMSQueueEntry) {
        try {
            await axios.post(`${this.notificationsServiceUrl}/internal/sms-queue`, {
                eventId: notification.eventId,
                message: notification.message
            }, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    async createSMSMessage(userId:string, message: string) {
        try {
            await axios.post(`${this.notificationsServiceUrl}/internal/send-sms-message`, {
                userId: userId,
                message: message
            }, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
        } catch (error) {
            console.error(error);
        }  
    }

}



export const notificationsService = new NotificationsService();