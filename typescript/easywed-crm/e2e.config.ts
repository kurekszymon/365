import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

export default {
  targets: [{
    engine: web(),
    app: {
      url: process.env.APP_URL ?? 'http://localhost:3000',
      command: {
        executable: 'pnpm',
        args: ['dev'],
        reuseExisting: true,
      },
    },
  }],
} satisfies E2EConfig;
