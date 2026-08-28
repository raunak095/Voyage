import { Response, NextFunction } from 'express';
import Notification from '../models/Notification.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const listNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const notifications = await Notification.find({ user: userId }).sort({ createdAt: -1 });
    return res.status(200).json(notifications);
  } catch (error) {
    next(error);
  }
};

export const readNotification = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const userId = req.user?.id;

  try {
    const notification = await Notification.findById(id);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });

    // Enforce ownership
    if (notification.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this notification' });
    }

    notification.read = true;
    await notification.save();

    return res.status(200).json(notification);
  } catch (error) {
    next(error);
  }
};

export const readAllNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    await Notification.updateMany({ user: userId, read: false }, { $set: { read: true } });
    return res.status(200).json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};
