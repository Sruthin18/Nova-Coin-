// db.ts
import fs from 'fs/promises';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'database.json');

let dbData: any = null;

async function loadDb() {
  if (dbData) return;
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    dbData = JSON.parse(data);
  } catch (e) {
    dbData = {
      users: [],
      achievements: [],
      transactions: [],
      withdrawals: []
    };
    await saveDb();
  }
}

async function saveDb() {
  await fs.writeFile(DB_FILE, JSON.stringify(dbData, null, 2));
}

export async function getDb() {
  await loadDb();
  return {
    get: async (table: string, query: any) => {
      return dbData[table].find((item: any) => {
        return Object.keys(query).every(key => item[key] === query[key]);
      });
    },
    run: async (table: string, op: 'INSERT' | 'UPDATE', data: any, query?: any) => {
      if (op === 'INSERT') {
        dbData[table].push(data);
      } else if (op === 'UPDATE') {
        const item = dbData[table].find((item: any) => {
          return Object.keys(query).every(key => item[key] === query[key]);
        });
        if (item) {
          Object.assign(item, data);
        }
      }
      await saveDb();
    }
  };
}
