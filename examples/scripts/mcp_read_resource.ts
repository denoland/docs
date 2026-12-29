/**
 * @title Read an MCP resource over Streamable HTTP
 * @difficulty intermediate
 * @tags cli
 * @run --allow-net=www.bitpont.com <url>
 * @resource {https://modelcontextprotocol.io/specification/2025-11-25/server/resources} MCP resources
 * @resource {https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/} Bitpont server setup
 * @group AI
 *
 * Connect to a remote MCP server and read a public JSON resource without
 * calling a tool or sending a prompt to a model.
 */

import { Client } from "npm:@modelcontextprotocol/sdk@1.32.2/client/index.js";
import { StreamableHTTPClientTransport } from "npm:@modelcontextprotocol/sdk@1.32.2/client/streamableHttp.js";

// Grant network access only to the host that handles the MCP requests.
const endpoint = new URL("https://www.bitpont.com/api/v1/mcp");
const client = new Client({ name: "resource-reader", version: "1.0.0" });
await client.connect(new StreamableHTTPClientTransport(endpoint));

try {
  // A resource URI identifies data on the server. Pass it back to the
  // client even when it uses a custom scheme that fetch() cannot open.
  const { resources } = await client.listResources();
  const resource = resources.find((r: { uri: string }) =>
    r.uri === "bitpont://products/bridge"
  );
  if (!resource) throw new Error("Bridge resource unavailable");

  const { contents } = await client.readResource({ uri: resource.uri });

  // Resources can contain text or binary data. Parse only JSON text.
  for (const part of contents) {
    if ("text" in part && part.mimeType === "application/json") {
      console.log(JSON.parse(part.text).name);
    }
  }
} finally {
  await client.close();
}
