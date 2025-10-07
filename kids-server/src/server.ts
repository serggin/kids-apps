import { createServer } from "http";
import express, { Express } from "express";
import cors from 'cors';
import { testHandler } from "./testHandler";
import { prepareHandler } from "./data/prepare";
import { createApi } from "./api";

import dotenv from 'dotenv';

dotenv.config();

const port = parseInt(process.env.SERVER_PORT || '5000');
const expressApp: Express = express();

    expressApp.use(cors());

expressApp.use(express.json());
expressApp.get("/test", testHandler);

expressApp.use("/prepare", prepareHandler);

createApi(expressApp);

expressApp.use(express.static("static"));

const server = createServer(expressApp);
server.listen(port, () => console.log(`HTTP Server listening on port ${port}`));
