import crypto from 'node:crypto';

export default (value: string): string => crypto.createHash('sha256').update(value).digest('hex');
