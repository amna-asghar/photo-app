import { defineBackend } from "@aws-amplify/backend";
import { Stack } from "aws-cdk-lib";
import {
  AuthorizationType,
  CognitoUserPoolsAuthorizer,
  Cors,
  LambdaIntegration,
  RestApi,
} from "aws-cdk-lib/aws-apigateway";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { restApiFunction } from "./rest-api/resource";
import { storage } from "./storage/resource";

const backend = defineBackend({
  auth,
  data,
  restApiFunction,
  storage,
});

const apiStack = backend.createStack("rest-api-stack");

const restApi = new RestApi(apiStack, "PhotoRestApi", {
  restApiName: "photoRestApi",
  deploy: true,
  deployOptions: { stageName: "prod" },
  defaultCorsPreflightOptions: {
    allowOrigins: Cors.ALL_ORIGINS,
    allowMethods: Cors.ALL_METHODS,
    allowHeaders: Cors.DEFAULT_HEADERS,
  },
});

const authorizer = new CognitoUserPoolsAuthorizer(
  apiStack,
  "CognitoAuthorizer",
  {
    cognitoUserPools: [backend.auth.resources.userPool],
  },
);

const lambdaIntegration = new LambdaIntegration(
  backend.restApiFunction.resources.lambda,
);

const photos = restApi.root.addResource("photos");
const count = photos.addResource("count");
count.addMethod("GET", lambdaIntegration, {
  authorizationType: AuthorizationType.COGNITO,
  authorizer,
});

backend.addOutput({
  custom: {
    API: {
      [restApi.restApiName]: {
        endpoint: restApi.url,
        region: Stack.of(restApi).region,
        apiName: restApi.restApiName,
      },
    },
  },
});
