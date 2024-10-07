import { EventVisibility, RSVPType } from "./event";
import { Point } from "./point";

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
        location: Point,
        location_label: string,
        photoId?: string,
        photoBlurhash?: string,
        ticketTiers: NewTicketTier[]
}

export const sampleNewEvent = {
    "name": "Summer Music Festival",
    "description": "Join us for a day of live music and fun!",
    "start": "2023-07-15T14:00:00Z",
    "end": "2023-07-15T23:00:00Z",
    "rsvpType": "RSVP",
    "categoryId": 1,
    "cityId": 101,
    "visibility": "PUBLIC",
    "language": "en",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "location_label": "Central Park, New York",
    "photoId": 1234,
    "photoBlurhash": "LKO2:N%2Tw=w]~RBVZRi};RPxuwH",
    "ticketTiers": [
        {
            "name": "General Admission",
            "description": "Standard entry to the festival",
            "price": 50,
            "currencyId": 1,
            "quantity": 1000,
            "expiresAt": "2023-07-14T23:59:59Z"
        },
        {
            "name": "VIP Pass",
            "description": "VIP entry with exclusive area access",
            "price": 150,
            "currencyId": 1,
            "quantity": 100,
            "expiresAt": "2023-07-14T23:59:59Z"
        }
    ]
};


export interface NewTicketTier {
    name: string,
    description: string,
    price: number,
    label: string,
    currencyId: number,
    ticketLimit: number,
    expires: Date
}
export default NewEvent