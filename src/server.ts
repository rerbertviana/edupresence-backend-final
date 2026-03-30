import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import routes from './routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api', routes);

app.get('/', (_req, res) => {
  res.send('Hello, EduPresence API with TypeScript!');
});

app.listen(port, () => {
  console.log(`EduPresence backend running on port ${port}`);
});
