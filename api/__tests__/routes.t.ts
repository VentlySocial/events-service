import { describe, test, expect } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import router from '../public/users'; // Replace with the actual path to your router file

const app = express();
app.use(express.json());
app.use('/', router);

describe('User Blocks Routes', () => {

  test('GET /me/blocks should return user blocks', async () => {
    const res = await request(app)
      .get('/me/blocks')
      .set('Authorization', 'Bearer yourAuthToken'); // Replace with appropriate token handling

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(expect.any(Array));
  });

  test('POST /me/blocks/:uuid should block a user', async () => {
    const uuidToBlock = '123'; // Replace with the actual UUID you want to test with

    const res = await request(app)
      .post(`/me/blocks/${uuidToBlock}`)
      .set('Authorization', 'Bearer yourAuthToken'); // Replace with appropriate token handling

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: 'User blocked' });
  });

  test('DELETE /me/blocks/:uuid should unblock a user', async () => {
    const uuidToUnblock = '123'; // Replace with the actual UUID you want to test with

    const res = await request(app)
      .delete(`/me/blocks/${uuidToUnblock}`)
      .set('Authorization', 'Bearer yourAuthToken'); // Replace with appropriate token handling

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: 'User unblocked' });
  });

});
