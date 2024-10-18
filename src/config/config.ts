import dotenv from 'dotenv';

dotenv.config();

export default {
  nodeEnv: process.env.NODE_ENV || 'local',
  port: process.env.PORT || 3001,
  awsRegion: process.env.AWS_REGION || 'us-west-2',
  jwtSecretKey: JSON.parse(process.env.jwt_secret_key || '{"SecretKey": "DEV"}')['SecretKey'],
  stripeApiKey: JSON.parse(process.env.stripe_secrets || '{"ApiKey": "sk_test_4eC39HqLyjWDarjtT1zdp7dc"}')['ApiKey']
}; 