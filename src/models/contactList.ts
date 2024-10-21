import { SimpleUser } from "./simpleUser";

export interface ContactList {
    id: string;
    name: string;
    attendees: SimpleUser[];
}