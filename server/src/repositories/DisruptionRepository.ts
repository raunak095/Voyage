import Disruption from '../models/Disruption.js';

export class DisruptionRepository {
  async findActiveForJourney(journeyId: string) {
    return await Disruption.findOne({ journey: journeyId, status: { $ne: 'resolved' } });
  }

  async findById(id: string) {
    return await Disruption.findById(id);
  }

  async create(disruptionData: any) {
    const newDisruption = new Disruption(disruptionData);
    await newDisruption.save();
    return newDisruption;
  }

  async update(id: string, updateData: any) {
    return await Disruption.findByIdAndUpdate(id, updateData, { new: true });
  }

  async resolve(disruptionId: string, recoveryPlanId: string) {
    return await Disruption.findByIdAndUpdate(disruptionId, {
      status: 'resolved',
      actualImpact: 'resolved_by_recovery_plan'
    }, { new: true });
  }
}

export const disruptionRepository = new DisruptionRepository();
