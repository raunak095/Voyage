import { Response, NextFunction } from 'express';
import User from '../models/User.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const user = await User.findById(userId).select('profile name email notificationPreferences accessibilityPreferences');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { name, profile, notificationPreferences, accessibilityPreferences } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name) user.name = name;
    if (profile) {
      user.profile = {
        avatar: profile.avatar !== undefined ? profile.avatar : user.profile.avatar,
        phone: profile.phone !== undefined ? profile.phone : user.profile.phone,
        bio: profile.bio !== undefined ? profile.bio : user.profile.bio
      };
    }
    if (notificationPreferences) {
      user.notificationPreferences = {
        email: notificationPreferences.email !== undefined ? notificationPreferences.email : user.notificationPreferences.email,
        push: notificationPreferences.push !== undefined ? notificationPreferences.push : user.notificationPreferences.push,
        sms: notificationPreferences.sms !== undefined ? notificationPreferences.sms : user.notificationPreferences.sms
      };
    }
    if (accessibilityPreferences) {
      user.accessibilityPreferences = accessibilityPreferences;
    }

    await user.save();
    return res.status(200).json({
      name: user.name,
      email: user.email,
      profile: user.profile,
      notificationPreferences: user.notificationPreferences,
      accessibilityPreferences: user.accessibilityPreferences
    });
  } catch (error) {
    next(error);
  }
};

export const getPreferences = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const user = await User.findById(userId).select('travelPreferences');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.status(200).json(user.travelPreferences || {});
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const preferencesData = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Merging properties or full replacement
    user.travelPreferences = {
      ...user.travelPreferences?.toObject(),
      ...preferencesData
    };

    await user.save();
    return res.status(200).json(user.travelPreferences);
  } catch (error) {
    next(error);
  }
};

export const onboardUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { travelPreferences, notificationPreferences, accessibilityPreferences } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (travelPreferences) {
      user.travelPreferences = {
        ...user.travelPreferences?.toObject(),
        ...travelPreferences
      };
    }
    if (notificationPreferences) {
      user.notificationPreferences = {
        ...user.notificationPreferences,
        ...notificationPreferences
      };
    }
    if (accessibilityPreferences) {
      user.accessibilityPreferences = accessibilityPreferences;
    }

    user.onboarded = true;
    await user.save();

    return res.status(200).json({
      message: 'Onboarding completed successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        onboarded: user.onboarded,
        travelPreferences: user.travelPreferences,
        notificationPreferences: user.notificationPreferences,
        accessibilityPreferences: user.accessibilityPreferences
      }
    });
  } catch (error) {
    next(error);
  }
};

