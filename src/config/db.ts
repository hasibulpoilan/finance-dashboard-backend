import crypto from 'crypto';

type Role = 'VIEWER' | 'ANALYST' | 'ADMIN';
type RecordType = 'INCOME' | 'EXPENSE';

const generateMockPrisma = () => {
  let users: any[] = [];
  let records: any[] = [];

  return {
    user: {
      findUnique: async ({ where }: any) => users.find(u => u.email === where.email || u.id === where.id) || null,
      findMany: async (args?: any) => users,
      create: async ({ data }: any) => {
        const newUser = { id: crypto.randomUUID(), ...data, isActive: true, createdAt: new Date(), updatedAt: new Date() };
        users.push(newUser);
        return newUser;
      },
      update: async ({ where, data }: any) => {
        const index = users.findIndex(u => u.id === where.id);
        if (index === -1) throw { code: 'P2025' };
        users[index] = { ...users[index], ...data, updatedAt: new Date() };
        return users[index];
      },
      delete: async ({ where }: any) => {
        users = users.filter(u => u.id !== where.id);
      },
      count: async () => users.length
    },
    financialRecord: {
      findUnique: async ({ where }: any) => records.find(r => r.id === where.id) || null,
      findMany: async ({ where, orderBy, take, select }: any = {}) => {
        let res = [...records];
        if (where?.type) res = res.filter(r => r.type === where.type);
        if (where?.category) res = res.filter(r => r.category === where.category);
        if (where?.date?.gte) res = res.filter(r => r.date >= where.date.gte);
        if (where?.date?.lte) res = res.filter(r => r.date <= where.date.lte);
        
        if (orderBy?.date === 'desc') res.sort((a, b) => b.date.getTime() - a.date.getTime());
        if (take) res = res.slice(0, take);
        
        if (select) {
           return res.map(r => {
              const selected: any = {};
              for (const key of Object.keys(select)) if (select[key]) selected[key] = r[key];
              return selected;
           });
        }
        return res;
      },
      create: async ({ data }: any) => {
        const newRecord = { id: crypto.randomUUID(), ...data, createdAt: new Date(), updatedAt: new Date() };
        records.push(newRecord);
        return newRecord;
      },
      update: async ({ where, data }: any) => {
        const index = records.findIndex(r => r.id === where.id);
        if (index === -1) throw { code: 'P2025' };
        records[index] = { ...records[index], ...data, updatedAt: new Date() };
        return records[index];
      },
      delete: async ({ where }: any) => {
        const index = records.findIndex(r => r.id === where.id);
        if (index === -1) throw { code: 'P2025' };
        records = records.filter(r => r.id !== where.id);
      },
      groupBy: async ({ by, _sum }: any) => {
        const groups: any = {};
        records.forEach(r => {
          const key = by.map((b: string) => r[b]).join('-');
          if (!groups[key]) {
            groups[key] = { _sum: { amount: 0 } };
            by.forEach((b: string) => groups[key][b] = r[b]);
          }
          groups[key]._sum.amount += r.amount;
        });
        return Object.values(groups);
      }
    }
  };
};

const prisma = generateMockPrisma();
export default prisma;
