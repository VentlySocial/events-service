import './instrument';
import express from 'express';
import config from './config/config';
import bodyParser from 'body-parser';
import eventsRoutes from './routes/eventsRoutes';
import healthcheckRoutes from './routes/healthcheckRoutes';
import currenciesRoutes from './routes/currenciesRoutes';
import postsRoutes from './routes/postsRoutes';
import citiesRoutes from './routes/citiesRoutes';
import stripeRoutes from './routes/stripeRoutes';
import contactsRoutes from './routes/contactsRoutes';
import paymentRoutes from './routes/paymentRoutes';
import sequelize from './config/db';
import { performStripeWebhook } from './controllers/stripeController';
import * as Sentry from '@sentry/node';

const app = express();

app.post('/payments/stripe/webhook', express.raw({ type: 'application/json' }), performStripeWebhook);

app.use(bodyParser.json());

eventsRoutes(app);
currenciesRoutes(app);
healthcheckRoutes(app);
citiesRoutes(app);
postsRoutes(app);
stripeRoutes(app);
contactsRoutes(app);
paymentRoutes(app);

Sentry.setupExpressErrorHandler(app);



// Start the server
app.listen(config.port, async () => {
  console.log(`Server is running on port ${config.port}`);
});



export default app