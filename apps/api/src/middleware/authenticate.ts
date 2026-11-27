import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { UserModel, IUser } from '../shared/models/user.model';
import { IMembership } from '../shared/models/membership.model';
import { ICompany } from '../shared/models/company.model';
import { RoleSlug } from '@techverse/contracts';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
  membership?: IMembership;
  activeCompany?: ICompany;
  activeRole?: RoleSlug;
}

export interface JwtPayload {
  userId: string;
  email: string;
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.techverse_token) {
      token = req.cookies.techverse_token;
    }

    if (!token) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication token is required',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    const user = await UserModel.findById(decoded.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'The user linked to this token no longer exists',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired authentication token',
        details: error instanceof Error ? error.message : undefined,
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
      },
    });
  }
}
