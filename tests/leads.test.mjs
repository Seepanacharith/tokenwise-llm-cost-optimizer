import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { start, stop, databasePath } from "./fixture.mjs";
import { followUpFor } from "../public/lib/engine.js";

test("follow-up offers match displayed cents at both boundaries", () => {
  assert.deepEqual([49.99,50,1000,1000.01].map(followUpFor),
    ["price-updates",null,null,"consultation"]);
});
test("private opt-ins, duplicate delivery and rejected mail", async (t) => {
  const base = await start({mockMail:true});
  t.after(stop);
  const post = (path, data) => fetch(base + "/api/" + path, {
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)
  });
  const db = new DatabaseSync(databasePath);
  try {
    for (const requests of [0,100000]) {
      const r = await post("reports",{lines:[{model:"gpt-6.3-astra",requests,input:6000,
        output:500,task:"chat",quality:"good enough is fine",prefix:0,batch:0}]});
      const {id} = await r.json();
      const data = {id,email:"test@example.com",consent:"on"};
      const interest = requests ? "consultation" : "price-updates";
      assert.equal((await post("leads",{...data,interest:requests?"price-updates":"consultation"})).status,400);
      const results = await Promise.all([1,2].map(async()=> (await (await post("leads",data)).json()).message));
      assert.equal(results.filter(x=>x.includes("accepted")).length,1);
      assert.equal(results.filter(x=>x.includes("already saved")).length,1);
      const lookup = () => db.prepare("SELECT interest FROM followups JOIN leads ON leads.id=followups.lead_id WHERE report_id=?").get(id);
      assert.equal(lookup(),undefined);
      await post("leads",{...data,interest});
      assert.equal(lookup().interest,interest);
      const shared = await (await fetch(base+"/api/reports/"+id)).text();
      assert.ok(!shared.includes(data.email) && !shared.includes(interest));
      const failed = await (await post("leads",{...data,email:"reject@example.com"})).json();
      assert.match(failed.message,/could not be sent/);
    }
  } finally { db.close(); }
});
