import { Strategy } from '@fastify/passport';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { findByEmail, verifyPassword } from '../users.ts';

type SignInRequest = FastifyRequest<{
  Body: { data?: { email?: string; password?: string } };
}>;

export default class FormStrategy extends Strategy {
  app: FastifyInstance;

  constructor(name: string, app: FastifyInstance) {
    super(name);
    this.app = app;
  }

  async authenticate(request: SignInRequest) {
    if (request.isAuthenticated()) {
      return this.pass();
    }

    const { email = '', password = '' } = request.body?.data ?? {};
    const user = await findByEmail(this.app.db, email);
    if (user && verifyPassword(user, password)) {
      return this.success(user);
    }

    return this.fail();
  }
}
