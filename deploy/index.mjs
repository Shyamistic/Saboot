import { readFile } from "node:fs/promises";
import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { readPolicy } from "./grounding.mjs";
import { service } from "./service.mjs";

const db=new DynamoDBClient({maxAttempts:1});
async function reserve() {
  const day=Math.floor(Date.now()/86400000);
  try {
    await db.send(new UpdateItemCommand({
      TableName:process.env.TABLE_NAME, Key:{id:{S:"day-"+day}},
      UpdateExpression:"SET expires = :ttl ADD #calls :one",
      ConditionExpression:"attribute_not_exists(#calls) OR #calls < :limit",
      ExpressionAttributeNames:{"#calls":"calls"},
      ExpressionAttributeValues:{":one":{N:"1"},":limit":{N:"120"},":ttl":{N:String((day+2)*86400)}}
    }));
    return true;
  } catch(error) {
    if(error.name==="ConditionalCheckFailedException") return false;
    throw error;
  }
}
const pages=JSON.parse(await readFile(new URL("./pages.json",import.meta.url),"utf8"));
const handle=service(await readPolicy(undefined,pages),reserve);
export const handler=event=>handle({
  method:event.requestContext.http.method,path:event.rawPath,headers:event.headers,
  origin:"https://"+event.requestContext.domainName,
  body:event.isBase64Encoded?Buffer.from(event.body,"base64").toString("utf8"):event.body
});
