import { createClient } from 'redis';
import  express from 'express';



const app = express();


const redisClient = createClient({
    url: process.env.REDIS_URL,
});


redisClient.on('connect', () => console.log('Redis Client Connected'));
redisClient.on('error', err => console.log('Redis Client Error', err));


// Wrap connection in an async IIFE
(async () => {
  try {
    await redisClient.connect();
    console.log('Connected to Redis successfully');

    // Define route only after Redis is connected
    app.get('/', async (req, res) => {
      let count = await redisClient.get('visits');
      count = count ? parseInt(count) + 1 : 1;
      await redisClient.set('visits', count);
      res.send(`Number of visits: ${count}`);
    });
  } catch (err) {
    console.error('Error connecting to Redis:', err);
  }
})();



app.listen(3000, () => console.log('Server listening on port 3000'));

