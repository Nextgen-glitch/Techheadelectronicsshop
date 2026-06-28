import express from 'express';
import apiRouter from '../server/apiRouter.js';

const app = express();

app.use(express.json());
app.use('/api', apiRouter); // Will handle /api/*

export default app;
