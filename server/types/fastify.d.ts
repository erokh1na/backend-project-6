import type fastifyPassport from '@fastify/passport';
import type { preValidationAsyncHookHandler } from 'fastify';
import type { Db } from '../db/index.ts';
import type { User } from '../db/schemas/index.ts';

declare module 'fastify' {
  interface FastifyInstance {
    db: Db;
    fp: typeof fastifyPassport;
    authenticate: preValidationAsyncHookHandler;
  }

  interface FastifyReply {
    render(viewPath: string, locals?: object): void;
    locals: Record<string, unknown>;
  }

  interface PassportUser extends User {}

  interface RouteShorthandOptions {
    name?: string;
  }
}

declare module '@fastify/secure-session' {
  interface SessionData {
    lang: 'ru' | 'en';
  }
}
