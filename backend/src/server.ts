import 'dotenv/config';
import app from './app';
import { runInitialMigrations } from './migrations/init';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

async function bootstrap() {
  try {
    await runInitialMigrations();

    app.listen(PORT, () => {
      console.log(`API escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error inicializando la aplicación:', error);
    process.exit(1);
  }
}

bootstrap();