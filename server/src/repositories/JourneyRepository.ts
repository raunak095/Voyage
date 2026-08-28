import Journey from '../models/Journey.js';

export class JourneyRepository {
  async findForUser(userId: string) {
    return await Journey.find({ user: userId }).sort({ createdAt: -1 });
  }

  async findById(id: string) {
    return await Journey.findById(id);
  }

  async create(journeyData: any) {
    const newJourney = new Journey(journeyData);
    await newJourney.save();
    return newJourney;
  }

  async update(id: string, journeyData: any) {
    return await Journey.findByIdAndUpdate(id, journeyData, { new: true });
  }

  async delete(id: string) {
    return await Journey.findByIdAndDelete(id);
  }

  async countForUser(userId: string) {
    return await Journey.countDocuments({ user: userId });
  }

  async insertMany(journeys: any[]) {
    return await Journey.insertMany(journeys);
  }
}

export const journeyRepository = new JourneyRepository();
