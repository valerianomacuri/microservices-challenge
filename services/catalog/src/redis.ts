import Redis from 'ioredis';
import { envs } from './envs';

export const redis = new Redis(envs.redisUrl);
