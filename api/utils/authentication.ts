
import { Request, Response, NextFunction } from 'express';

export interface MiddlewareRequest extends Request {
  user?: { id: number };
}

const authenticate = (req: MiddlewareRequest,
    res: Response,
    next: NextFunction) => {
    // Mock authentication middleware
    const token = req.headers.authorization;
    if (token && token.startsWith('Bearer ')) {
        req.user = { id: 0 };
        next();
    } else {
        // Will be executed if not authorized
        res.status(401).json({ error: 'Unauthorized' });
    }
};

export default authenticate;