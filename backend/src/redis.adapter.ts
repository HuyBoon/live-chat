import { Logger } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;
  private readonly logger = new Logger(RedisIoAdapter.name);

  async connectToRedis(redisUrl: string): Promise<void> {
    // Determine if we need specific socket configurations based on the URL
    // Upstash provides rediss:// URLs which inherently use TLS
    const isTls = redisUrl.startsWith('rediss://');
    
    this.logger.log(`Initializing Redis client... (TLS: ${isTls})`);

    const pubClient = createClient({ 
      url: redisUrl,
      socket: {
        // Simple reconnect strategy capping at 3000ms
        reconnectStrategy: (retries: number) => {
          this.logger.warn(`Redis disconnected. Reconnect attempt: ${retries}`);
          return Math.min(retries * 100, 3000);
        },
        // We can add specific Upstash/TLS options here if needed later 
        // e.g. tls: isTls, rejectUnauthorized: false
      }
    });

    pubClient.on('error', (err) => {
      this.logger.error('Redis Publisher Client Error:', err);
    });

    const subClient = pubClient.duplicate();

    subClient.on('error', (err) => {
      this.logger.error('Redis Subscriber Client Error:', err);
    });

    try {
      await Promise.all([pubClient.connect(), subClient.connect()]);
      this.logger.log('Successfully connected to Redis Upstash (Pub/Sub)');
      this.adapterConstructor = createAdapter(pubClient, subClient);
    } catch (err) {
      this.logger.error('Could not connect to Redis.', err);
      // Depending on if you want the app to crash without redis or not
      // throw err; 
    }
  }

  createIOServer(port: number, options?: ServerOptions): any {
    const server = super.createIOServer(port, options);
    if (this.adapterConstructor) {
      server.adapter(this.adapterConstructor);
    } else {
      this.logger.warn('Redis adapter not initialized, falling back to in-memory adapter');
    }
    return server;
  }
}
