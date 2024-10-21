

import { Express } from 'express';
import { getContacts } from '../controllers/contactsController';

export default function (app: Express) {
    app.get('/contacts', getContacts);
}
