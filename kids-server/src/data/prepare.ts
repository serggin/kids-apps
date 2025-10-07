import mysql from 'mysql2/promise';
import { connect } from "./helpers";
import { Request, Response } from "express";
import { faker } from '@faker-js/faker';

export const prepareHandler = async (req: Request, res: Response) => {
    let db;
    try {
        db = await connect();
        await createTables(db);
        await seedDb(db, 20);
        res.send('database prepared');
    } catch (err: any) {
        res.send(err.message);
    } finally {
        if (db) {
            await db.end();
        }
    }
}

const createTables = async (db: mysql.Connection) => {
    await db.query(`
CREATE TABLE IF NOT EXISTS ideas (
  id INT NOT NULL AUTO_INCREMENT,
  title VARCHAR(64) NOT NULL,
  description TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE INDEX title_UNIQUE (title ASC) VISIBLE) ENGINE=INNODB      
    `);

    await db.query(`
CREATE TABLE IF NOT EXISTS votes (
    ip VARCHAR(39) NOT NULL,
    idea_id INT NOT NULL,
    FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE,
    PRIMARY KEY (ip, idea_id)
) ENGINE=INNODB        
    `);
}

const seedDb = async (db: mysql.Connection, limit: number = 20) => {
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    await db.query('TRUNCATE TABLE votes');
    await db.query('TRUNCATE TABLE ideas');
    await db.query('SET FOREIGN_KEY_CHECKS = 1');
    let sql = `INSERT INTO ideas (id, title, description) VALUES `;
    for (let id = 1; id <= limit; id++) {
        sql += `(${id}, 'Idea # ${id}', '${faker.lorem.text()}')${id < limit ? ',' : ''} `
    }
    await db.query(sql);
}

