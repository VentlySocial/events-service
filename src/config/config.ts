import dotenv from 'dotenv';

dotenv.config();

type StripeSecrets = {
  ApiKey: string;
  WebhookSecret?: string;
};

function loadStripeSecrets(): StripeSecrets {
  const serializedSecrets = process.env.stripe_secrets;

  if (!serializedSecrets) {
    throw new Error('stripe_secrets environment variable is required');
  }

  const parsedSecrets: unknown = JSON.parse(serializedSecrets);

  if (
    typeof parsedSecrets !== 'object' ||
    parsedSecrets === null ||
    !('ApiKey' in parsedSecrets) ||
    typeof parsedSecrets.ApiKey !== 'string' ||
    parsedSecrets.ApiKey.trim() === ''
  ) {
    throw new Error('stripe_secrets.ApiKey must be a non-empty string');
  }

  const webhookSecret = 'WebhookSecret' in parsedSecrets
    ? parsedSecrets.WebhookSecret
    : undefined;

  if (webhookSecret !== undefined && typeof webhookSecret !== 'string') {
    throw new Error('stripe_secrets.WebhookSecret must be a string');
  }

  return {
    ApiKey: parsedSecrets.ApiKey,
    WebhookSecret: webhookSecret
  };
}

const stripeSecrets = loadStripeSecrets();

export default {
  nodeEnv: process.env.NODE_ENV || 'local',
  port: process.env.PORT || 3001,
  awsRegion: process.env.AWS_REGION || 'us-west-2',
  jwtSecretKey: JSON.parse(process.env.jwt_secret_key || '{"SecretKey": "DEV"}')['SecretKey'],
  stripeApiKey: stripeSecrets.ApiKey,
  stripeWebhookSecret: stripeSecrets.WebhookSecret,
  webdomain: process.env.webdomain || 'app.ventlyapp.com'
};
