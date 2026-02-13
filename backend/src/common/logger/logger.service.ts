import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import * as winston from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LoggerService implements NestLoggerService {
    private logger: winston.Logger;
    private context?: string;

    constructor(private configService: ConfigService) {
        this.logger = winston.createLogger({
            level: this.configService.get('LOG_LEVEL', 'info'),
            format: winston.format.combine(
                winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                winston.format.errors({ stack: true }),
                winston.format.splat(),
                winston.format.json(),
            ),
            defaultMeta: { service: this.configService.get('APP_NAME', 'NestJS') },
            transports: [
                // Console transport
                new winston.transports.Console({
                    format: winston.format.combine(
                        winston.format.colorize(),
                        winston.format.printf(({ timestamp, level, message, context, trace, ...meta }) => {
                            const ctx = context ? `[${context}]` : '';
                            const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
                            return `${timestamp} ${level} ${ctx} ${message} ${metaStr} ${trace || ''}`;
                        }),
                    ),
                }),
                // File transport - errors
                new DailyRotateFile({
                    filename: `${this.configService.get('LOG_DIR', 'logs')}/error-%DATE%.log`,
                    datePattern: 'YYYY-MM-DD',
                    level: 'error',
                    maxFiles: '30d',
                    maxSize: '20m',
                }),
                // File transport - combined
                new DailyRotateFile({
                    filename: `${this.configService.get('LOG_DIR', 'logs')}/combined-%DATE%.log`,
                    datePattern: 'YYYY-MM-DD',
                    maxFiles: '30d',
                    maxSize: '20m',
                }),
            ],
        });
    }

    setContext(context: string) {
        this.context = context;
    }

    log(message: string, context?: string) {
        this.logger.info(message, { context: context || this.context });
    }

    error(message: string, trace?: string, context?: string) {
        this.logger.error(message, { trace, context: context || this.context });
    }

    warn(message: string, context?: string) {
        this.logger.warn(message, { context: context || this.context });
    }

    debug(message: string, context?: string) {
        this.logger.debug(message, { context: context || this.context });
    }

    verbose(message: string, context?: string) {
        this.logger.verbose(message, { context: context || this.context });
    }
}
