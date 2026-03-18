import { Router, type IRouter } from "express";
import { db, appsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { SubmitAppBody, ListAppsResponse, GetAppResponse, GetAppParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/apps", async (_req, res) => {
  const apps = await db.select().from(appsTable).orderBy(appsTable.submittedAt);
  const parsed = ListAppsResponse.parse(apps.map(a => ({
    ...a,
    logoUrl: a.logoUrl ?? undefined,
  })));
  res.json(parsed.map(a => ({ ...a, submittedAt: a.submittedAt.toISOString() })));
});

router.post("/apps", async (req, res) => {
  const body = SubmitAppBody.parse(req.body);
  const [app] = await db.insert(appsTable).values(body).returning();
  const parsed = GetAppResponse.parse({
    ...app,
    logoUrl: app.logoUrl ?? undefined,
  });
  res.status(201).json({ ...parsed, submittedAt: parsed.submittedAt.toISOString() });
});

router.get("/apps/:id", async (req, res) => {
  const { id } = GetAppParams.parse({ id: Number(req.params.id) });
  const [app] = await db.select().from(appsTable).where(eq(appsTable.id, id));
  if (!app) {
    res.status(404).json({ message: "App not found" });
    return;
  }
  const parsed = GetAppResponse.parse({
    ...app,
    logoUrl: app.logoUrl ?? undefined,
  });
  res.json({ ...parsed, submittedAt: parsed.submittedAt.toISOString() });
});

export default router;
