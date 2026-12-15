import { Module, Global } from '@nestjs/common';
import Redis, { RedisOptions } from 'ioredis';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => {
        const redisUrl = process.env.REDIS_URL;

        if (redisUrl) {
          const useTls = redisUrl.startsWith('rediss://');
          return new Redis(redisUrl, {
            ...(useTls ? { tls: {} } : {}),
            maxRetriesPerRequest: null,
          });
        }

        const useTls =
          process.env.REDIS_TLS === 'true' ||
          (process.env.REDIS_HOST || '').includes('upstash.io');

        const options: RedisOptions = {
          host: process.env.REDIS_HOST || 'localhost',
          port: Number(process.env.REDIS_PORT) || 6379,
          ...(process.env.REDIS_USERNAME
            ? { username: process.env.REDIS_USERNAME }
            : {}),
          ...(process.env.REDIS_PASSWORD
            ? { password: process.env.REDIS_PASSWORD }
            : {}),
          ...(useTls ? { tls: {} } : {}),
          maxRetriesPerRequest: null,
        };

        return new Redis(options);
      },
    },
  ],
  exports: ['REDIS_CLIENT'],
})
export class RedisModule {}