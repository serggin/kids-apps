import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { connect } from "./helpers";

interface IdeaDO extends RowDataPacket {
    id: number;
    title: string;
    description: string;
    can_vote: boolean;
}

export const getIdeas = async (ip: string): Promise<IdeaDO[]> => {
    const sql = `
SELECT id, title, description, IF(v.idea_id, 0, 1) as can_vote
FROM ideas i 
LEFT JOIN votes v ON v.ip = ? AND v.idea_id = i.id
LEFT JOIN (SELECT idea_id, COUNT(ip) AS 'votes' FROM votes GROUP BY idea_id) vv ON vv.idea_id = i.id
ORDER BY can_vote desc, IFNULL(vv.votes, 0) DESC
`;
    return arrayQueryWrapper<IdeaDO>(sql, [ip]);
}

interface ICount extends RowDataPacket {
    count: number;
}
export const getIpVotesTotal = async (ip: string): Promise<number> => {
    const sql = `
SELECT COUNT(ip) AS 'count' FROM votes WHERE ip=?    
    `;
    return arrayQueryWrapper<ICount>(sql, [ip])
        .then(data => data[0].count);
}

export const addVote = async (ip: string, idea_id: number): Promise<boolean> => {
    const sql = `
INSERT INTO votes (ip, idea_id) VALUES (?,?)    
    `;
    const result = await execQueryWrapper(sql, [ip, idea_id]);
    return false;
}

const arrayQueryWrapper = async <T extends RowDataPacket>(sql: string, placeholders?: any[]): Promise<T[]> => {
    let db;
    let error;
    let results: T[] = [];
    try {
        db = await connect();
        [results] = await db.query<T[]>(sql, placeholders);
    } catch (err: any) {
        console.error(err);
        error = err.sqlMessage
    } finally {
        if (db)
            await db.end();
    }
    if (error) {
        return Promise.reject(error);
    }
    return Promise.resolve(results);
}

const execQueryWrapper = async (sql: string, placeholders?: any[]): Promise<ResultSetHeader | undefined> => {
    let db;
    let error;
    let result: ResultSetHeader | undefined;
    try {
        db = await connect();
        [result] = await db.query<ResultSetHeader>(sql, placeholders);
    } catch (err: any) {
        console.error(err);
        error = err.sqlMessage
    } finally {
        if (db)
            await db.end();
    }
    if (error) {
        return Promise.reject(error);
    }
    return Promise.resolve(result);
}
