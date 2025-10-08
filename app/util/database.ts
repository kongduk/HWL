import { MongoClient } from 'mongodb';

const url = process.env.MONGODB_URI || '';
if (!url) throw new Error('Please define the MONGODB_URI environment variable');

let cachedClient: Promise<MongoClient>;

declare global {
  // 전역에 _mongo 프로퍼티 타입 선언 (개발환경 중복 연결 방지용)
  // eslint-disable-next-line no-var
  var _mongo: Promise<MongoClient> | undefined;
}

export async function connectDB(): Promise<MongoClient> {
  if (process.env.NODE_ENV === 'development') {
    if (!global._mongo) {
      global._mongo = new MongoClient(url).connect();
    }
    cachedClient = global._mongo;
  } else {
    cachedClient = new MongoClient(url).connect();
  }
  return cachedClient;
}
