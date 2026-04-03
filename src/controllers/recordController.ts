import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/authMiddleware';

export const createRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const userId = req.user!.id;

    const record = await prisma.financialRecord.create({
      data: { amount, type, category, date: new Date(date), notes, userId },
    });
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

export const getRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, category, startDate, endDate } = req.query;

    const filter: any = {};
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.gte = new Date(startDate as string);
      if (endDate) filter.date.lte = new Date(endDate as string);
    }

    const records = await prisma.financialRecord.findMany({
      where: filter,
      orderBy: { date: 'desc' },
    });
    res.json(records);
  } catch (error) {
    next(error);
  }
};

export const getRecordById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const record = await prisma.financialRecord.findUnique({ where: { id } });

    if (!record) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }
    res.json(record);
  } catch (error) {
    next(error);
  }
};

export const updateRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { amount, type, category, date, notes } = req.body;

    const data: any = { amount, type, category, notes };
    if (date) data.date = new Date(date);

    const record = await prisma.financialRecord.update({
      where: { id },
      data,
    });
    res.json(record);
  } catch (error) {
    // Check if error is due to record not found
    if ((error as any).code === 'P2025') {
       res.status(404).json({ error: 'Record not found' });
       return;
    }
    next(error);
  }
};

export const deleteRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await prisma.financialRecord.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if ((error as any).code === 'P2025') {
      res.status(404).json({ error: 'Record not found' });
      return;
    }
    next(error);
  }
};
