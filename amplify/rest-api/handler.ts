import type { APIGatewayProxyHandler } from "aws-lambda";

export const handler: APIGatewayProxyHandler = async (event) => {
  console.log(
    "REST API called",
    JSON.stringify(event.requestContext?.authorizer?.claims ?? {}),
  );
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
    },
    body: JSON.stringify({
      message: "Hello from the protected REST API",
      user: event.requestContext?.authorizer?.claims?.email ?? "unknown",
      time: new Date().toISOString(),
    }),
  };
};
