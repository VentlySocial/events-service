export interface NewTicketTier {
    uuid?: string,
    name: string,
    description: string,
    price: number,
    label: string,
    currencyId: number,
    ticketLimit: number,
    expires: Date
}