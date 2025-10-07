import mysql from 'mysql2/promise';

export const connect = async (): Promise<mysql.Connection> => {
    return await mysql.createConnection({
        host        : process.env.MYSQL_HOST || 'localhost',
        port        : parseInt(process.env.MYSQL_PORT || '3306'),
        user        : process.env.MYSQL_USER || 'logiclike',
        password    : process.env.MYSQL_PASSWORD || 'logiclike',
        database    : process.env.MYSQL_DATABASE || 'logiclike'
    });
}
