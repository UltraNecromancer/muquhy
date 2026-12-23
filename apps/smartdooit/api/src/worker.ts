// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { createApp } from './app.js';
import { readConfig } from './config.js';

let app: ReturnType<typeof createApp> | undefined;

export default {
  fetch(
    request: Request,
    env: NodeJS.ProcessEnv
  ): Response | Promise<Response> {
    app ??= createApp(readConfig(env));
    return app.fetch(request);
  }
};
