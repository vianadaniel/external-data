import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configDotenv } from 'dotenv';
import './instrument';

configDotenv.apply(process.env);

async function bootstrap(): Promise<void> {
  if (!process.env.SECRET_KEY) {
    throw new Error('SECRET_KEY is required');
  }

  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT);
  console.log(`External Data Server is running on port ${process.env.PORT}`);
}
bootstrap();
