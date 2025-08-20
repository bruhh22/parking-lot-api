import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

/**
 * Bootstrap the NestJS application
 * Entry point for the Car Parking System API
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Enable global validation pipe for DTO validation
  // This ensures all incoming requests are validated against DTO schemas
  app.useGlobalPipes(
    new ValidationPipe({
      // Remove properties that don't have decorators
      whitelist: true,
      // Automatically transform payloads to be objects typed according to their DTO classes
      transform: true,
      // Throw errors for unknown properties
      forbidNonWhitelisted: true,
      // Detailed error messages for development
      disableErrorMessages: false,
      // Transform string parameters to numbers when needed
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Enable CORS for frontend integration
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:4200'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Set global prefix for all routes
  app.setGlobalPrefix('api/v1');

  // Configure application port
  const port = process.env.PORT || 3000;

  // Start the server
  await app.listen(port);

  // Log application start information
  logger.log(`🚀 Car Parking System API is running on: http://localhost:${port}/api/v1`);
  logger.log(`📚 API Documentation available at: http://localhost:${port}/api/v1/status`);

  // Log available endpoints
  logger.log('📋 Available Endpoints:');
  logger.log('   POST   /api/v1/parking_lot     - Initialize parking lot');
  logger.log('   PATCH  /api/v1/parking_lot     - Expand parking lot');
  logger.log('   POST   /api/v1/park            - Park a car');
  logger.log('   POST   /api/v1/clear           - Clear a parking slot');
  logger.log('   GET    /api/v1/status          - Get parking lot status');
  logger.log('   GET    /api/v1/registration_numbers/:color - Get cars by color');
  logger.log('   GET    /api/v1/slot_numbers/:color        - Get slots by color');
  logger.log('   GET    /api/v1/slot/:registration          - Get slot by registration');

  // Handle graceful shutdown
  process.on('SIGTERM', async () => {
    logger.log('🛑 SIGTERM received, shutting down gracefully...');
    await app.close();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    logger.log('🛑 SIGINT received, shutting down gracefully...');
    await app.close();
    process.exit(0);
  });
}

// Handle bootstrap errors
bootstrap().catch((error) => {
  console.error('❌ Error starting the application:', error);
  process.exit(1);
});
