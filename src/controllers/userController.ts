import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, role: true, isActive: true, createdAt: true },
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { role, isActive } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { role, isActive },
      select: { id: true, email: true, role: true, isActive: true },
    });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    // Using simple deletion for assignment, soft delete is another option
    await prisma.user.delete({ where: { id } });
    
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
