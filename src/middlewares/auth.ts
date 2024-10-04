import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/config';
import userService from '../services/userService';
import { User } from '../models/user';



export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
    
        if (!token) {
          throw new Error();
        }
    
        const decoded = await jwt.verify(token, config.jwtSecretKey);

        if (!decoded ||!decoded.sub) { 
          throw new Error();
        }

        const userId = typeof decoded.sub === 'string' ? decoded.sub : decoded.sub();
        const user = await userService.getUser(userId);
    
        if (!user) {
          throw new Error();
        }
    
        req.user = user;
        req.token = token;
        next();
      } catch (error) {
        res.status(401).json({ message: 'Please authenticate' });
      }
};


export const optionalAuthenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {

    
    
    const token = req.header('Authorization')?.replace('Bearer ', '');
  

    console.log(token);
      if (!token) {
        return next();
      }
      console.log(config.jwtSecretKey);
      const decoded = await jwt.verify(token, config.jwtSecretKey);

      console.log(decoded);
      if (!decoded ||!decoded.sub) { 
        return next();
      }

      const userId = typeof decoded.sub === 'string' ? decoded.sub : decoded.sub();
      const user = await userService.getUser(userId);
  
      if (!user) {
        return next();
      }
  
      req.user = user;
      req.token = token;
      next();
    } catch (error) {
      console.log(error);
      return next();
    }
};


export default authenticate;