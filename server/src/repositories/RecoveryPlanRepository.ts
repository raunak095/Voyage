import RecoveryPlan from '../models/RecoveryPlan.js';

export class RecoveryPlanRepository {
  async findByDisruption(disruptionId: string) {
    return await RecoveryPlan.find({ affectedSegment: disruptionId });
  }

  async findForJourney(journeyId: string) {
    return await RecoveryPlan.find({ journey: journeyId });
  }

  async findById(id: string) {
    return await RecoveryPlan.findById(id);
  }

  async create(planData: any) {
    const newPlan = new RecoveryPlan(planData);
    await newPlan.save();
    return newPlan;
  }

  async createMany(plansData: any[]) {
    return await RecoveryPlan.insertMany(plansData);
  }

  async update(id: string, updateData: any) {
    return await RecoveryPlan.findByIdAndUpdate(id, updateData, { new: true });
  }
}

export const recoveryPlanRepository = new RecoveryPlanRepository();
export const alternativeRepository = recoveryPlanRepository; // export alias for compatibility
