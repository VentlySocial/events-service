import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/config';
import userService from '../services/userService';
import { User } from '../models/user';



export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string
  roles?: number[]
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
    
        if (!token) {
          throw new Error();
        }

        if (config.nodeEnv === "local" || config.nodeEnv === "development") {
          if (token === "test") {
            req.user = {
              uuid: "test",
              firstName: "Test",
              lastName: "User",
              profilePhotoId: "defaultPhotoId",
              profilePhotoBlurhash: "defaultBlurhash",
              phoneNumber: "000-000-0000",
              isConfirmed: false,
              isActive: false
            } as User;
            req.token = token;
            return next();
          }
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
        if (typeof decoded === 'object' && 'roles' in decoded) {
          req.roles = decoded.roles as number[];
        } else {
          req.roles = [];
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
      if (!token) {
        return next();
      }
      if (config.nodeEnv === "local" || config.nodeEnv === "development") {
        if (token === "test") {
          req.user = {
            uuid: "test",
            firstName: "Test",
            lastName: "User",
            profilePhotoId: "defaultPhotoId",
            profilePhotoBlurhash: "defaultBlurhash",
            phoneNumber: "000-000-0000",
            isConfirmed: false,
            isActive: false
          } as User;
          req.token = token;
          return next();
        }
      }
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