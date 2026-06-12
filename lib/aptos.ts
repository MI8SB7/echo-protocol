import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";

export const APTOS_NETWORK = process.env.NEXT_PUBLIC_APTOS_NETWORK === "mainnet" ? Network.MAINNET : Network.TESTNET;
export const ECHO_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_ECHO_CONTRACT_ADDRESS || "0xYOUR_ADDRESS";

const aptosConfig = new AptosConfig({ network: APTOS_NETWORK });
export const aptosClient = new Aptos(aptosConfig);

// Helpers for Registry
export async function getProfileView(address: string) {
  try {
    const response = await aptosClient.view({
      payload: {
        function: `${ECHO_CONTRACT_ADDRESS}::registry::get_profile`,
        functionArguments: [address],
      }
    });
    // Returns: [username, public_key, shelby_profile_blob_id]
    return {
      username: response[0] as string,
      publicKey: response[1] as string,
      blobId: response[2] as string,
    };
  } catch (error) {
    console.error("Profile not found or error:", error);
    return null;
  }
}

export async function getAddressByUsername(username: string): Promise<string | null> {
  try {
    const response = await aptosClient.view({
      payload: {
        function: `${ECHO_CONTRACT_ADDRESS}::registry::get_address_by_username`,
        functionArguments: [username],
      }
    });
    return response[0] as string;
  } catch (error) {
    console.error("Username not found or error:", error);
    return null;
  }
}

// Transaction Helpers
export function buildRegisterProfilePayload(username: string, publicKey: string, blobId: string): any {
  return {
    data: {
      function: `${ECHO_CONTRACT_ADDRESS}::registry::register_profile`,
      functionArguments: [username, publicKey, blobId],
    }
  };
}

export function buildSendMessagePayload(recipientAddress: string, blobId: string): any {
  return {
    data: {
      function: `${ECHO_CONTRACT_ADDRESS}::messaging::send_message`,
      functionArguments: [recipientAddress, blobId],
    }
  };
}

// Event Helpers
export async function fetchInboxEvents(accountAddress: string): Promise<any[]> {
  try {
    const url = `https://fullnode.${APTOS_NETWORK}.aptoslabs.com/v1/accounts/${accountAddress}/events/${ECHO_CONTRACT_ADDRESS}::messaging::InboxEvents/message_events`;
    const res = await fetch(url);
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error("Failed to fetch events:", error);
    return [];
  }
}
