import { Express } from 'express';
import authenticate from '../middlewares/auth';
import { optionalAuthenticate } from '../middlewares/auth';
import { createEvent, updateEvent, deleteEvent, getEvent, getEventByShortUrl } from '../controllers/eventsController';
import { createTicketTier, getTicketTiers, deleteTicketTier, updateTicketTier } from '../controllers/ticketTierController';
import { removeCohost, getCohostsByEvent, createInvite, respondToCohostInvite } from '../controllers/eventCohostController';
import { rsvp, getRsvpsByEvent } from '../controllers/rsvpController';
import { getRsvpRequestsByEvent, respondToRsvpRequest } from '../controllers/rsvpRequestController';
import { getEvents, getPublicEventsForOrganization, getPublicEventsForUser } from '../controllers/eventsListingController';

import express from 'express';
import { checkCohostPermission } from '../middlewares/checkEventPermissions';
import { createInvitation, getInvitations } from '../controllers/invitationController';
import { getCategories } from '../controllers/categoriesController';

export default function (app: Express) {
    // Event Routes
    app.get('/events', optionalAuthenticate, getEvents);
    app.post('/events', authenticate, createEvent);
    app.get('/events/:uuid', optionalAuthenticate, getEvent);
    app.get('/e/:shorturl', optionalAuthenticate, getEventByShortUrl);
    app.post('/events/:uuid', authenticate, checkCohostPermission, updateEvent);
    app.delete('/events/:uuid', authenticate, checkCohostPermission, deleteEvent);

    // Ticket Tiers Routes
    app.get('/events/:uuid/ticket_tiers', getTicketTiers);
    app.post('/events/:uuid/ticket_tiers', authenticate, checkCohostPermission, createTicketTier);
    app.post('/events/:uuid/ticket_tiers/:ticketTierUuid', authenticate, checkCohostPermission, updateTicketTier);
    app.delete('/events/:uuid/ticket_tiers/:ticketTierUuid', authenticate, checkCohostPermission, deleteTicketTier);

    // Event Cohosts Routes
    app.get('/events/:uuid/cohosts', getCohostsByEvent);
    app.post('/events/:uuid/cohosts', authenticate, checkCohostPermission, createInvite);
    app.put('/events/:uuid/cohosts', authenticate, respondToCohostInvite);
    app.delete('/events/:uuid/cohosts/:cohostId', authenticate, checkCohostPermission, removeCohost);

    // RSVP Routes
    app.put('/events/:uuid/rsvps', authenticate, rsvp);
    app.get('/events/:uuid/rsvps', optionalAuthenticate, getRsvpsByEvent);

    // RSVP Requests Routes
    app.get('/events/:uuid/requests', authenticate, checkCohostPermission, getRsvpRequestsByEvent);
    app.put('/events/:uuid/requests/:userId', authenticate, checkCohostPermission, respondToRsvpRequest);

    // Categories Routes
    app.get('/categories', getCategories);
    
    // Invitations Routes
    app.get('/events/:uuid/invites', authenticate, checkCohostPermission, getInvitations);
    app.post('/events/:uuid/invites', authenticate, checkCohostPermission, createInvitation);

    app.get('/users/:uuid/events', optionalAuthenticate, getPublicEventsForUser);
    app.get('/organizations/:uuid/events', optionalAuthenticate, getPublicEventsForOrganization);

    // Payments Routes
    //outer.get('/events/:uuid/payments', authenticate, getPaymentLink);

}
