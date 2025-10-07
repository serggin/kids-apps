import { Request, Response } from "express";

export const testHandler = async (req: Request, res: Response) => {
    res.send('testHandler');
}