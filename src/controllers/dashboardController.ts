import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';

export const getDashboardSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawTotals = await prisma.financialRecord.groupBy({
      by: ['type'],
      _sum: {
        amount: true,
      },
    });

    let totalIncome = 0;
    let totalExpenses = 0;

    rawTotals.forEach((group: any) => {
      if (group.type === 'INCOME') totalIncome = group._sum.amount || 0;
      if (group.type === 'EXPENSE') totalExpenses = group._sum.amount || 0;
    });

    const netBalance = totalIncome - totalExpenses;

    const categoryWiseRaw = await prisma.financialRecord.groupBy({
      by: ['category', 'type'],
      _sum: {
        amount: true,
      },
    });

    const categoryWiseTotals = categoryWiseRaw.map((g: any) => ({
      category: g.category,
      type: g.type,
      total: g._sum.amount || 0
    }));

    const recentActivity = await prisma.financialRecord.findMany({
      orderBy: { date: 'desc' },
      take: 5,
      select: {
        id: true,
        amount: true,
        type: true,
        category: true,
        date: true,
      }
    });

    res.json({
      totalIncome,
      totalExpenses,
      netBalance,
      categoryWiseTotals,
      recentActivity,
    });
  } catch (error) {
    next(error);
  }
};
