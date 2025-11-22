import { AgentMail } from 'agentmail';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=agentmail',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || !connectionSettings.settings.api_key) {
    throw new Error('AgentMail not connected');
  }
  return {apiKey: connectionSettings.settings.api_key};
}

export async function getUncachableAgentMailClient() {
  const {apiKey} = await getCredentials();
  return new AgentMail({
    baseUrl: "https://api.agentmail.to",
    apiKey: apiKey
  });
}

export async function createInbox(username: string) {
  try {
    const client = await getUncachableAgentMailClient();
    
    const inbox = await client.inboxes.create({
      username,
      domain: "chatty.app"
    });
    
    console.log(`Successfully created inbox for ${username}:`, inbox);
    return inbox;
  } catch (error: any) {
    console.error(`Failed to create inbox for ${username}:`, error);
    console.error("Error details:", {
      message: error?.message,
      status: error?.status,
      statusCode: error?.statusCode,
      response: error?.response?.data
    });
    throw error;
  }
}

export async function sendEmail(inboxId: string, to: string, subject: string, body: string) {
  const client = await getUncachableAgentMailClient();
  
  const response = await client.inboxes.messages.send(inboxId, {
    to: [to],
    subject,
    text: body,
  });
  
  return response;
}

export async function getInboxMessages(inboxId: string) {
  const client = await getUncachableAgentMailClient();
  
  const response = await client.inboxes.messages.list(inboxId);
  
  return response;
}
