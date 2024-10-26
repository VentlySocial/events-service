export enum NotificationQueueEntryTypes {
    USER_RSVP = "USER_RSVP",
    EVENT_CREATED = "EVENT_CREATED",
    EVENT_UPDATED = "EVENT_UPDATED",
    NEW_RSVP_REQUEST = "NEW_RSVP_REQUEST",
    RSVP_REQUEST_RESPONSE = "RSVP_REQUEST_RESPONSE",
    COHOST_INVITATION = "COHOST_INVITATION"
}

export interface NotificationQueueEntry {
    type: NotificationQueueEntryTypes;
    notification: BaseNotification;
}

export interface BaseNotification {

}

export interface UserRsvpNotification extends BaseNotification {
    userId: string;
    eventId: string;
    name: string;
}

export interface EventCreatedNotification extends BaseNotification {
    eventId: string;
    eventName: string;
    creatorUserId?: string;
    creatorOrganizationId?: string;
}

export interface EventUpdatedNotification extends BaseNotification {
    eventId: string;
}

export interface NewRsvpRequestNotification extends BaseNotification {
    eventId: string;
    userId: string;
    name: string;
}

export interface RsvpRequestResponseNotification extends BaseNotification {
    eventId: string;
    userId: string;
    response: boolean;
}

export interface CohostInvitationNotification extends BaseNotification {
    eventId: string;
    eventName: string;
    userId: string;
    inviterName: string;
}