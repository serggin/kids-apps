import { Express, Request } from "express";
import { getIdeas, getIpVotesTotal, addVote } from "../data/queries";

export const createApi = (app:Express) => {
    app.get('/api/ideas', async (req, res) => {
        try {
            const ip = getIp(req);
            if (ip) {
                const data = await getIdeas(ip);
                res.json(data);
                res.end();
            } else {
                res.status(409).end();
            }
        } catch(err: any) {
            res.status(500).send(err)
        }
    });

    app.post('/api/vote', async (req, res) => {
        const ip = getIp(req);
        if (ip) {
            const {idea_id} = req.body;
            const total = await getIpVotesTotal(ip);
            if (total >= parseInt(process.env.IP_LIMIT || '10')) {
                res.status(409).end();
            } else {
                const result = await addVote(ip, idea_id);
                res.status(201).end();
            }
        } else {
            res.status(409).end();
        }
    })
}

const getIp = (req: Request): string | undefined => {
    const ip1 = req.headers['x-forwarded-for'] || req.headers['x-real-ip'];
    const ip2 = req.socket.remoteAddress;
    return ip1 && (Array.isArray(ip1) ? ip1[0] : ip1) || ip2;
}