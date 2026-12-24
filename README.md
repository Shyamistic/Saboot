# Saboot 1.0

Saboot is an independent life insurance explainer for SBI Life Smart Shield Plus, UIN 111N150V01. Ask a question in English, Hindi or Hinglish, inspect the cited policy page, try another date and save the explanation as a Proof Card.

## Run locally

Use Node.js 24 and an AWS identity with permission to invoke the chosen Amazon Nova model and its inference profile. Bedrock requests use your AWS account and may incur charges.

1. Run `npm ci`.
2. Configure a short-lived AWS profile using your usual AWS sign-in method. For a named profile, create a local `.env` containing `AWS_PROFILE=your-profile`. The AWS SDK also supports its standard credential provider chain. Keep credentials outside the project.
3. Run `npm start` and open [Ask Saboot](http://127.0.0.1:4173/). Stop with Ctrl+C.
4. Run `npm test` for offline source, language and governance tests.

The defaults are `AWS_REGION=ap-south-1`, `BEDROCK_MODEL_ID=apac.amazon.nova-lite-v1:0` and `PORT=4173`. The APAC inference profile can route requests across regions. Use fictional questions. The server sends the question, catalogue and selected policy pages to Bedrock. It does not store a chat history. Saving a card records the question and answer in this browser.

Opening `index.html` directly selects the local guide. The simulator, rule checks, policy library and card exports work offline. Cards are scoped to the browser origin. File mode and the web server therefore have separate collections.

## Try these examples

- “Does my cover automatically increase when I get married?”
- “मासिक प्रीमियम २० दिन से बकाया है। क्या कवर चालू है?”
- “Shaadi ke 7 mahine baad cover badhega kya?”

## How the governance check works

The Node server verifies the PDF digest and reads the clause anchors from pages 24–28, 30 and 31 at startup. A changed document requires reviewing its mappings before use. The local matcher selects a single relevant topic. Nova reads the question with the policy evidence and returns a topic and page. The server withholds unsupported, conflicting or malformed results. The client independently rebuilds supported wording from the same versioned catalogue before it enables a Proof Card.

The catalogue covers 16 topics. It uses controlled answers and limited timing calculations. A topic match checks the clause mapping and wording, with individual eligibility and actual claim decisions left to SBI Life. The main simulator is a fictional policy with explicit assumptions. The separate AI governance tab checks an adviser draft against that scenario and only allows the exact controlled wording through.

The test corpus contains authored synthetic questions in three languages. Tests simulate the model response to exercise the release gate without credentials or network access. They measure regression coverage, not model accuracy. Live smoke tests should use a small selection of representative questions.

## Policy and service references

- [SBI Life policy wording](https://www.sbilife.co.in/documents/d/sbil/policy-document-15)
- [SBI Life product prospectus](https://www.sbilife.co.in/documents/d/sbil/product-brochure-prospectus-15)
- [AWS Nova Lite model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-lite.html)
- [Amazon Bedrock Converse](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/bedrock-runtime/command/ConverseCommand/)

The server binds to loopback. Public hosting would require user authentication, shared rate controls, data handling review and insurer approval for live customer use.
