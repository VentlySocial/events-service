

import { Express } from 'express';
import { getContacts } from '../controllers/contactsController';
import authenticate from '../middlewares/auth';

export default function (app: Express) {
    app.get('/events/:uuid/contacts', authenticate, getContacts);
}
