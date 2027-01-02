import { MongoClient } from 'mongodb';
let client;
export async function db() {
  client ||= new MongoClient(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  return client.db('davenix');
}
