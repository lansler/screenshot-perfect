import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  listSubscriptions,
  saveSubscription,
  targetPriceSchema,
  type PlanName,
  type Subscription,
} from "@/lib/subscriptions-api";

type Plan = {
  name: PlanName;
  code: string;
  title: string;
  english: string;
  hint: string;
  note?: string;
};

const plans: Plan[] = [
  { name: "tokyo", code: "TYO", title: "台北 ✈ 東京", english: "Taipei to Tokyo", hint: "9,000" },
  { name: "seoul", code: "SEL", title: "台北 ✈ 首爾", english: "Taipei to Seoul", hint: "6,600" },
  {
    name: "london",
    code: "LON",
    title: "台北 ✈ 倫敦",
    english: "Taipei to London",
    hint: "25,000",
    note: "長程票價資料較少，會往後最多找 6 個月；出發日以通知信為準。",
  },
];

export function RouteSubscriptions({ email }: { email: string }) {
  const subscriptions = useQuery({
    queryKey: ["subscriptions", email],
    queryFn: () => listSubscriptions(email),
  });
  return (
    <section className="routes-section" aria-labelledby="routes-title">
      <h2 id="routes-title">追蹤航線 / Track a route</h2>
      <p>設定新台幣目標價，票價降到目標價以下就寄 email 通知你。</p>
      {subscriptions.isError && (
        <p role="alert" className="form-error">
          {subscriptions.error.message}
        </p>
      )}
      <div className="plan-grid">
        {plans.map((plan) => (
          <PlanCard
            key={plan.name}
            email={email}
            plan={plan}
            loading={subscriptions.isPending}
            current={subscriptions.data?.find((item) => item.plan_name === plan.name)}
          />
        ))}
      </div>
    </section>
  );
}

function PlanCard({
  email,
  plan,
  current,
  loading,
}: {
  email: string;
  plan: (typeof plans)[number];
  current: Subscription | undefined;
  loading: boolean;
}) {
  const queryClient = useQueryClient();
  // null means the visitor has not typed yet, so the saved target stays visible.
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState("");
  const value = draft ?? (current ? String(current.target_price) : "");
  const mutation = useMutation({
    mutationFn: saveSubscription,
    onSuccess: async (saved) => {
      const key = ["subscriptions", email];
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Subscription[]>(key, (rows = []) => [
        ...rows.filter((row) => row.plan_name !== saved.plan_name),
        saved,
      ]);
      setDraft(null);
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const price = targetPriceSchema.safeParse(value);
    if (!price.success) {
      setInvalid(price.error.issues[0]?.message ?? "請輸入目標價");
      return;
    }
    setInvalid("");
    mutation.mutate({ email, planName: plan.name, targetPrice: price.data });
  }

  const error = invalid || mutation.error?.message;
  return (
    <article className="plan-card" aria-label={plan.title}>
      <div className="plan-head">
        <span className="route-chip">
          TPE
          <Plane />
          {plan.code}
        </span>
        {current && (
          <span className="subscribed-badge">
            <Check size={12} />
            已訂閱
          </span>
        )}
      </div>
      <h3>{plan.title}</h3>
      <p className="plan-english">{plan.english}</p>
      {plan.note && <p className="plan-english">{plan.note}</p>}
      <p className="plan-status">
        {current
          ? `目前目標價 NT$${current.target_price.toLocaleString("en-US")}`
          : `近期參考價約 NT$${plan.hint}`}
      </p>
      <form onSubmit={submit} noValidate>
        <label>
          目標價（NT$）
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={value}
            placeholder={plan.hint.replace(",", "")}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid("");
              mutation.reset();
            }}
          />
        </label>
        <Button type="submit" disabled={loading || mutation.isPending}>
          {mutation.isPending ? "儲存中…" : current ? "更新目標價" : "開始追蹤"}
        </Button>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        {mutation.isSuccess && (
          <p role="status" className="form-message">
            已儲存，票價達標時會寄信給你。
          </p>
        )}
      </form>
    </article>
  );
}
