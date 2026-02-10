import { app } from "./app";

const port = Number(process.env.PORT || 5001);
app.listen(port, () => {
  console.log(`firebase-functions-api listening on :${port}`);
});
