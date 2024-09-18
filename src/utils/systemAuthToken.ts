import jwt from 'jsonwebtoken';
import config from '../config/config';

const generateJwtToken = (): string => {
    return jwt.sign({ "id": "system" }, config.jwtSecretKey, { algorithm: 'HS256', issuer: "ventlyapp.com", subject: "system" });
}

const systemAuthToken = generateJwtToken();
export default systemAuthToken;
