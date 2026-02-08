import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { config } from './config/config.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { infoRouter } from './modules/info/info.routes.js';
import { filesRouter } from './modules/files/file.routes.js';
import { errorHandler } from './shared/middleware/errorHandler.js';
import { AppError } from './shared/utils/AppError.js';
import { StatusCodes } from 'http-status-codes';

const app = express();

const corsOptions: cors.CorsOptions = {
  origin: config.cors.origin === '*' ? true : config.cors.origin,
  credentials: true,
};

app.use(cors(corsOptions));
app.options(/(.*)/, cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(process.cwd(), 'public')));

app.use('/', authRouter);
app.use('/', infoRouter);
app.use('/', filesRouter);

app.all(/(.*)/, (req, _res, next) => {
  next(new AppError(StatusCodes.NOT_FOUND, `Route ${req.originalUrl} not found`));
});

app.use(errorHandler);

export { app };
