import { type ClientSchema, a, defineData } from "@aws-amplify/backend";

const schema = a.schema({
  Photo: a
    .model({
      caption: a.string().required(),
      s3Key: a.string(),
    })
    .authorization((allow) => [allow.owner(), allow.groups(["Admins"])]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});
