import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger, ValidationPipe } from '@nestjs/common';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import { NestExpressApplication } from '@nestjs/platform-express';
import { TranformResponseInterceptor } from './common/interceptors/transform-response.interceptor.js';
import { AllExpectionFilter } from './common/filters/all-expection.filter.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';




async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  app.enableCors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const uploadPath = join(__dirname, '..', 'uploads');

  app.useStaticAssets(uploadPath, {
    prefix: '/uploads/',
  });

  app.useGlobalPipes(new ValidationPipe())
  app.useGlobalInterceptors(new TranformResponseInterceptor());
  app.useGlobalFilters(new AllExpectionFilter())
  //Swagger
  const config = new DocumentBuilder().setTitle("Library Api docs")
    .setDescription("Tài liệu Library API")
    .setVersion("1.0.0")
    .addTag("Library")
    .addBearerAuth({
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      name: "AUthorization",
      description: "Nhập JWT",
      in: "header"
    },
      "access-token").build()

  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup("api/docs", app, document)
  const port = process.env.PORT || 5000;
  await app.listen(port, '0.0.0.0');

  Logger.log(`Application is running in ${port}`)
  Logger.log(`Swagger docs is running on ${port}/api/docs`)
}
await bootstrap();
