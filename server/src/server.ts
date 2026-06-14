import { app } from './app.js';
import { config } from './config.js';
import { connectDatabase } from './db.js';

const bootstrap = async () => {
  await connectDatabase();
  app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
  });
};

bootstrap().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
