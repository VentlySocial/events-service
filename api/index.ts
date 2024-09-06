import express from 'express';
import bodyParser from 'body-parser';

const app = express();
app.use(bodyParser.json());


require('./public/users.ts')(app);
require('./public/blocks')(app);
require('./public/followers')(app);
require('./public/healthcheck')(app);


// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
