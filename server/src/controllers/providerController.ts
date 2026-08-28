import { Response } from 'express';
import { providerHealthTracker } from '../providers/ProviderHealthTracker.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getProviderHealth = async (req: AuthenticatedRequest, res: Response) => {
  // Return the health array securely (hiding stack traces or keys)
  const healthList = providerHealthTracker.listStatuses();
  return res.status(200).json(healthList);
};
