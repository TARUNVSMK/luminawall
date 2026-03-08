const serverless = require('serverless-http');

const app = require('../app');
const connectDB = require('../config/db');

const handler = serverless(app, {
  binary: ['image/*'],
});

module.exports.handler = async (event, context) => {
  await connectDB();
  return handler(event, context);
};
