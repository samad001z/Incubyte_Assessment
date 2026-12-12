import express from 'express';

const app = express();

app.get('/api/health', (_req, res) => {
  res.sendStatus(200);
});

export default app;
