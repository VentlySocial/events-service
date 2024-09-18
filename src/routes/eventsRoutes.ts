import { Express } from 'express';
import authenticate from '../middlewares/auth';
import { createEvent, updateEvent, createTicketTier, getTicketTiers, deleteTicketTier } from '../controllers/eventsController';

export default function (app: Express) {
    app.post('/events', authenticate, createEvent);
    app.put('/events/:uuid', authenticate, updateEvent);
    app.post('/events/:uuid/ticket-tiers', authenticate, createTicketTier);
    app.get('/events/:uuid/ticket-tiers', authenticate, getTicketTiers);
    app.delete('/events/ticket-tiers/:id', authenticate, deleteTicketTier);

}
