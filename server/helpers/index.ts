import i18next, { type TOptions } from 'i18next';
import _ from 'lodash';
import type { FastifyInstance } from 'fastify';

export default (app: FastifyInstance) => ({
  route(name: string, params?: Record<string, string | number>) {
    return app.reverse(name, params);
  },
  t(key: string, options?: TOptions) {
    return i18next.t(key, options);
  },
  _,
  getAlertClass(type: string) {
    switch (type) {
      case 'error':
        return 'border-red-300 bg-red-50 text-red-900';
      case 'success':
        return 'border-green-300 bg-green-50 text-green-900';
      case 'info':
        return 'border-blue-300 bg-blue-50 text-blue-900';
      default:
        throw new Error(`Unknown flash type: '${type}'`);
    }
  },
  formatDate(str: string | Date) {
    const date = new Date(str);
    return date.toLocaleString();
  },
});
