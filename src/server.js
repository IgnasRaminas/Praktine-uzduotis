import express from 'express';

const app = express();
const port = Number(process.env.PORT || 3000);

app.disable('x-powered-by');

const server = app.listen(port, () => {
  console.log(`Server listening on port ${server.address().port}`);
});
