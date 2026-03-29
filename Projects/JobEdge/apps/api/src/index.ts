import { createApp } from './app';

const PORT = parseInt(process.env.PORT ?? '3001', 10);

const app = createApp();

app.listen(PORT, () => {
  console.log(`[JobEdge API] Server running on port ${PORT}`);
});
