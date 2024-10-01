import { EventVisibility, RSVPType } from "./event";

export interface NewEvent {
        name: string;
        organizationId?: string;
        description: string;
        start: Date,
        end?: Date,
        rsvpType: RSVPType,
        categoryId: number,
        cityId: number,
        visibility: EventVisibility,
        language: string,
        latitude: number,
        longitude: number,
        location_label: string,
        photoId?: number,
        photoBlurhash?: string,
        ticketTiers: NewTicketTier[]
}

export interface NewTicketTier {
    name: string,
    description: string,
    price: number,
    currencyId: number,
    quantity: number,
    expiresAt: Date
}
export default NewEvent