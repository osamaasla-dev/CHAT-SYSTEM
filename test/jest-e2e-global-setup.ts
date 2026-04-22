import { execSync } from 'child_process';
import path from 'path';
import './test-env';

export default function globalSetup() {
  const rootDir = path.resolve(__dirname, '..');

  execSync('npx prisma migrate deploy', {
    cwd: rootDir,
    stdio: 'inherit',
    env: {
      ...process.env,
    },
  });
}
