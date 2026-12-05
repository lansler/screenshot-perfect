import { z } from "zod";

// Route subscriptions live in DynamoDB behind API Gateway; the browser holds no AWS credentials.
export const planNames = ["tokyo", "seoul", "london"] as const;
export type PlanName = (typeof planNames)[number];

export const targetPriceSchema = z.coerce
  .number({ error: "請輸入目標價" })
  .int("目標價需為整數")
  .min(1, "目標價需大於 0")
  .max(1_000_000, "目標價不可超過 1,000,000");

const subscriptionSchema = z.object({
  route: z.string(),
  plan_name: z.enum(planNames),
  target_price: z.number(),
});
const listSchema = z.object({ subscriptions: z.array(subscriptionSchema) });
export type Subscription = z.infer<typeof subscriptionSchema>;

function apiUrl(path: string) {
  const base = import.meta.env["VITE_FLIGHT_API_URL"];
  if (!base) throw new Error("尚未設定訂閱服務網址（VITE_FLIGHT_API_URL）。");
  return `${String(base).replace(/\/$/, "")}${path}`;
}

export async function listSubscriptions(email: string): Promise<Subscription[]> {
  const response = await fetch(apiUrl(`/subscriptions?email=${encodeURIComponent(email)}`));
  if (!response.ok) throw new Error("無法載入訂閱資料，請稍後再試。");
  return listSchema.parse(await response.json()).subscriptions;
}

export async function saveSubscription(input: {
  email: string;
  planName: PlanName;
  targetPrice: number;
}) {
  const response = await fetch(apiUrl("/subscribe"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      plan_name: input.planName,
      target_price: input.targetPrice,
    }),
  });
  if (!response.ok) throw new Error("訂閱儲存失敗，請稍後再試。");
  return subscriptionSchema.parse(await response.json());
}
