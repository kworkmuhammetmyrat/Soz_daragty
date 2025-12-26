import { Pool } from 'pg';

// LOKAL POSTGRESQL BAGLANYŞYGY
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'sozdaragty',        // pgAdmin-de döreden database ady
  user: 'postgres',
  password: 'AnnamammedowM2108',            // PostgreSQL gurlanda ýazan parolyňyz! Müňme goýuň!
});

// UUID döretmek
export const generateId = () => crypto.randomUUID();

// Umumy soraglar
export const query = async (sql: string, params: any[] = []) => {
  const client = await pool.connect();
  try {
    const res = await client.query(sql, params);
    return res.rows;
  } finally {
    client.release();
  }
};

export const single = async (sql: string, params: any[] = []) => {
  const rows = await query(sql, params);
  return rows[0] || null;
};

// Goşmak
export const insert = async (table: string, data: Record<string, any>) => {
  const id = data.id || generateId();
  const keys = ['id', ...Object.keys(data).filter(k => k !== 'id')];
  const values = [id, ...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id')];
  const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders}) RETURNING id`;
  await query(sql, values);
  return id;
};

// Üýtgetmek
export const update = async (
  table: string,
  data: Record<string, any>,
  where: string,
  whereParams: any[] = []
) => {
  const setParts = Object.keys(data).map((key, i) => `${key} = $${i + 1}`);
  const setValues = Object.values(data);
  const sql = `UPDATE ${table} SET ${setParts.join(', ')} WHERE ${where}`;
  await query(sql, [...setValues, ...whereParams]);
};

// Söz funksiýalary
export const getWordsByLength = async (
  length: number,
  startingLetter?: string,
  language?: 'tm' | 'en' | 'all'
) => {
  let sql = 'SELECT id, word, language FROM words WHERE length = $1';
  const params: any[] = [length];
  let paramIndex = 2;

  if (startingLetter) {
    sql += ` AND starting_letter = $${paramIndex}`;
    params.push(startingLetter.toUpperCase());
    paramIndex++;
  }

  if (language && language !== 'all') {
    sql += ` AND language = $${paramIndex}`;
    params.push(language);
  }

  sql += ' ORDER BY word';
  return await query(sql, params);
};

export const addWord = async (word: string, language: 'tm' | 'en' = 'tm') => {
  const upper = word.toUpperCase().trim();
  if (!upper) return;

  await query(
    `INSERT INTO words (id, word, length, starting_letter, language)
     VALUES (uuid_generate_v4(), $1, $2, $3, $4)
     ON CONFLICT (word) DO NOTHING`,
    [upper, upper.length, upper[0], language]
  );
};

// Bu funksiýa diňe polling üçin gerek däl, emma säwlik bermeýänçä goýýaly
export const getDbVersion = () => Date.now(); // Her gezek täze san berýär → her gezek load() işlär