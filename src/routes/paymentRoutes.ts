import express, { Express } from 'express';
import { createIntent } from '../controllers/paymentController';
import { authenticate } from '../middlewares/auth';

export default function (app: Express) {
    app.post('/payments/intent', authenticate, createIntent)
}
