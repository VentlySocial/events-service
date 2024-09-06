import express from 'express';
import bodyParser from 'body-parser';

const app = express();
app.use(bodyParser.json());


require('./public/currencies.ts')(app);
require('./public/events')(app);


// Start the server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Events Service is running on port ${PORT}`);
});
