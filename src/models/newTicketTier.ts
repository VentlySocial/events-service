export interface NewTicketTier {
    label: string;
    name: string;
    description: string;
    price: number;
    currencyId: number;
    quantity: number;
    expiresAt?: Date;
}