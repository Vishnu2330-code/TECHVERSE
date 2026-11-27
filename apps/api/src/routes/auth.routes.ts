import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../shared/models/user.model';
import { MembershipModel } from '../shared/models/membership.model';
import { CompanyModel } from '../shared/models/company.model';
import { config } from '../config';
import { LoginSchema } from '@techverse/contracts';

export const authRouter = Router();

authRouter.post('/login', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = LoginSchema.parse(req.body);

    const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    // Find all memberships
    const memberships = await MembershipModel.find({
      userId: user._id,
      status: 'ACTIVE',
    }).populate('companyId');

    if (memberships.length === 0 && !user.isSystemAdmin) {
      res.status(403).json({
        success: false,
        error: {
          code: 'NO_ACTIVE_MEMBERSHIPS',
          message: 'User account has no active company memberships',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const primaryMembership = memberships[0];
    const company = primaryMembership ? (primaryMembership.companyId as any) : null;

    const tokenPayload = {
      userId: user._id.toString(),
      email: user.email,
    };

    const accessToken = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });
    const refreshToken = jwt.sign(tokenPayload, config.refreshSecret, {
      expiresIn: config.refreshExpiresIn as any,
    });

    res.cookie('techverse_token', accessToken, {
      httpOnly: true,
      secure: false, // local dev
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('techverse_refresh', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user._id.toString(),
          email: user.email,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
          isSystemAdmin: user.isSystemAdmin,
        },
        activeMembership: primaryMembership
          ? {
              id: primaryMembership._id.toString(),
              companyId: company._id.toString(),
              companyName: company.legalName,
              role: primaryMembership.role,
              status: primaryMembership.status,
              department: primaryMembership.department,
              clientOrgId: primaryMembership.clientOrgId?.toString(),
            }
          : null,
        activeCompany: company
          ? {
              id: company._id.toString(),
              legalName: company.legalName,
              slug: company.slug,
              currency: company.currency,
              timezone: company.timezone,
            }
          : null,
        availableMemberships: memberships.map((m) => {
          const comp = m.companyId as any;
          return {
            id: m._id.toString(),
            companyId: comp._id.toString(),
            companyName: comp.legalName,
            role: m.role,
            status: m.status,
            department: m.department,
            clientOrgId: m.clientOrgId?.toString(),
          };
        }),
      },
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/refresh', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const refreshToken = req.cookies?.techverse_refresh || req.body?.refreshToken;
    if (!refreshToken) {
      res.status(401).json({
        success: false,
        error: {
          code: 'REFRESH_TOKEN_REQUIRED',
          message: 'Refresh token is required',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const decoded = jwt.verify(refreshToken, config.refreshSecret) as { userId: string; email: string };
    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const newAccessToken = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn as any }
    );

    res.cookie('techverse_token', newAccessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Expired or invalid refresh token',
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
      },
    });
  }
});

authRouter.post('/logout', (_req: Request, res: Response): void => {
  res.clearCookie('techverse_token');
  res.clearCookie('techverse_refresh');
  res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
});
