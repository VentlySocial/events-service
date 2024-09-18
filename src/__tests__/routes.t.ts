import request from 'supertest';
import app from '..';

describe('API Routes', () => {
  let jwtToken: string;
  const baseUrl = '/'; // Remove 'http://localhost:3000' from the baseUrl

  beforeAll(async () => {
    // Authenticate and get JWT token
    const authResponse = await request(app)
      .post(`${baseUrl}auth/signin`)
      .send({ phoneNumber: "6505564141" });
    
    const verificationUuid = authResponse.body.userId;
    console.log(verificationUuid);

    const verificationCode = await request(app)
      .get(`${baseUrl}auth/verification-code/${verificationUuid}`);
    
    const confirmResponse = await request(app)
      .post(`${baseUrl}auth/confirm`)
      .send({ phoneNumber: "6505564141", code: verificationCode.body.code });
    
    jwtToken = confirmResponse.body.token;
  });

  describe('Authentication', () => {
    it('should begin authentication', async () => {
      const response = await request(app)
        .post(`${baseUrl}auth/signin`)
        .send({ phoneNumber: "6505564141" });
      expect(response.status).toBe(200);
    });

    it('should get verification code and confirm it', async () => {
      // Get verification code
      const verificationResponse = await request(app)
        .get(`${baseUrl}auth/verification-code/000424f4-0c16-4cd1-8b6c-62757f6b447a`);
      expect(verificationResponse.status).toBe(200);
      
      const verificationCode = verificationResponse.body.verificationCode;
      
      // Confirm verification code
      const confirmResponse = await request(app)
        .post(`${baseUrl}auth/confirm`)
        .send({ phoneNumber: "6505564141", code: verificationCode });
      expect(confirmResponse.status).toBe(200);
      jwtToken = confirmResponse.body.jwt;
    });
  });

  describe('Healthcheck API', () => {
    it('should return 200 OK', async () => {
        const res = await request(app).get('/healthcheck');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: 'OK' });
    });
    
  });
  
  describe('User Management', () => {
    it('should get current user', async () => {
      const response = await request(app)
        .get(`${baseUrl}me`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });

    it('should update profile', async () => {
      const response = await request(app)
        .put(`${baseUrl}me`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({
          firstName: "John",
          lastName: "Doe",
          bio: "Test bio"
        });
      expect(response.status).toBe(200);
    });

    it('should get user by UUID', async () => {
      const userUuid = 'ccb838b1-76d5-4982-bb87-4b99db835b5c'; // Replace with an actual UUID
      const response = await request(app)
        .get(`${baseUrl}users/${userUuid}`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });

    it('should delete account', async () => {
      const response = await request(app)
        .delete(`${baseUrl}me`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });
  });

  describe('User Interactions', () => {
    it('should block user', async () => {
      const userUuid = 'ccb838b1-76d5-4982-bb87-4b99db835b5c'; // Replace with an actual UUID
      const response = await request(app)
        .post(`${baseUrl}me/blocks/${userUuid}`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });

    it('should get my blocks', async () => {
      const response = await request(app)
        .get(`${baseUrl}me/blocks`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });

    it('should unblock user', async () => {
      const userUuid = 'ccb838b1-76d5-4982-bb87-4b99db835b5c'; // Replace with an actual UUID
      const response = await request(app)
        .delete(`${baseUrl}me/blocks/${userUuid}`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });

    it('should follow user', async () => {
      const response = await request(app)
        .put(`${baseUrl}me/followers`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ followingId: "b3dd7d2c-3db8-4fd9-b220-c5fe8bbadba3" });
      expect(response.status).toBe(200);
    });

    it('should get user\'s followers list', async () => {
      const userUuid = 'ccb838b1-76d5-4982-bb87-4b99db835b5c'; // Replace with an actual UUID
      const response = await request(app)
        .get(`${baseUrl}users/${userUuid}/followers`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });

    it('should get user\'s following list', async () => {
      const userUuid = 'ccb838b1-76d5-4982-bb87-4b99db835b5c'; // Replace with an actual UUID
      const response = await request(app)
        .get(`${baseUrl}users/${userUuid}/following`)
        .set('Authorization', `Bearer ${jwtToken}`);
      expect(response.status).toBe(200);
    });

    it('should unfollow user', async () => {
      const response = await request(app)
        .delete(`${baseUrl}me/followers`) // Changed from PUT to DELETE
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({ followingId: "ccb838b1-76d5-4982-bb87-4b99db835b5c" });
      expect(response.status).toBe(200);
    });
  });
});