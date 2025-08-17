import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Quiz Engine API',
      version: '1.0.0',
      description: 'A simple API for managing and taking quizzes, built with Express, TypeScript, and MongoDB.',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token',
        },
      },
      schemas: {
        CreateUserDto: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            password: { type: 'string', minLength: 8, example: 'password123' },
          },
          required: ['email', 'password'],
        },
        LoginUserDto: {
            type: 'object',
            properties: {
              email: { type: 'string', format: 'email', example: 'user@example.com' },
              password: { type: 'string', example: 'password123' },
            },
            required: ['email', 'password'],
        },
        CreateQuizDto: {
            type: 'object',
            properties: {
                title: { type: 'string', example: 'General Knowledge Quiz' },
                description: { type: 'string', example: 'A fun quiz about various topics.' },
                isPublished: { type: 'boolean', example: false }
            },
            required: ['title']
        },
      }
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API docs
};

export const specs = swaggerJsdoc(options);