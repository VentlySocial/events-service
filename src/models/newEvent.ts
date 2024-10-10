import { EventVisibility, RSVPType } from "./event";
import { NewTicketTier } from "./newTicketTier";
import { Point } from "./point";

export interface NewEvent {
        name: string;
        organizationId?: string;
        description: string;
        start: Date,
        end?: Date,
        rsvpType: RSVPType,
        categoryId: number,
        cityId: string,
        visibility: EventVisibility,
        language: string,
        location: Point,
        location_label: string,
        photoId?: string,
        photoBlurhash?: string,
        ticketTiers: NewTicketTier[]
}

export default NewEvent