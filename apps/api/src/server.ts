import { buildApp } from './app.ts';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? 'localhost' ;

try {
  await buildApp().listen({ port, host });
} catch (error) {
  console.error(error);
  process.exit(1);
}
