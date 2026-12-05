import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RouteSubscriptions } from "@/components/RouteSubscriptions";

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

describe("Route subscriptions", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("VITE_FLIGHT_API_URL", "https://api.example.test");
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    cleanup();
    fetchMock.mockReset();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const renderRoutes = () =>
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <RouteSubscriptions email="traveller@example.com" />
      </QueryClientProvider>,
    );

  it("shows a saved subscription as subscribed", async () => {
    fetchMock.mockResolvedValue(
      json({ subscriptions: [{ route: "TPE-TYO", plan_name: "tokyo", target_price: 10000 }] }),
    );
    renderRoutes();

    const tokyo = within(screen.getByRole("article", { name: "台北 ✈ 東京" }));
    expect(await tokyo.findByText("已訂閱")).toBeInTheDocument();
    expect(tokyo.getByText("目前目標價 NT$10,000")).toBeInTheDocument();
    expect(tokyo.getByRole("button", { name: "更新目標價" })).toBeInTheDocument();
  });

  it("posts the target price and flips the card to subscribed", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ subscriptions: [] }))
      .mockResolvedValueOnce(
        json({ ok: true, route: "TPE-SEL", plan_name: "seoul", target_price: 7000 }),
      );
    renderRoutes();

    const seoul = within(screen.getByRole("article", { name: "台北 ✈ 首爾" }));
    const button = await seoul.findByRole("button", { name: "開始追蹤" });
    await vi.waitFor(() => expect(button).toBeEnabled());
    fireEvent.change(seoul.getByLabelText("目標價（NT$）"), { target: { value: "7000" } });
    fireEvent.click(button);

    expect(await seoul.findByText("已訂閱")).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(url).toBe("https://api.example.test/subscribe");
    expect(JSON.parse(String(init.body))).toEqual({
      email: "traveller@example.com",
      plan_name: "seoul",
      target_price: 7000,
    });
  });

  it("subscribes to London and shows a saved London row", async () => {
    fetchMock
      .mockResolvedValueOnce(
        json({ subscriptions: [{ route: "TPE-LON", plan_name: "london", target_price: 24000 }] }),
      )
      .mockResolvedValueOnce(
        json({ ok: true, route: "TPE-LON", plan_name: "london", target_price: 23000 }),
      );
    renderRoutes();

    const london = within(screen.getByRole("article", { name: "台北 ✈ 倫敦" }));
    expect(await london.findByText("目前目標價 NT$24,000")).toBeInTheDocument();
    fireEvent.change(london.getByLabelText("目標價（NT$）"), { target: { value: "23000" } });
    fireEvent.click(london.getByRole("button", { name: "更新目標價" }));

    expect(await london.findByText("目前目標價 NT$23,000")).toBeInTheDocument();
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({
      email: "traveller@example.com",
      plan_name: "london",
      target_price: 23000,
    });
  });

  it("rejects an empty target price without calling the API", async () => {
    fetchMock.mockResolvedValue(json({ subscriptions: [] }));
    renderRoutes();

    const tokyo = within(screen.getByRole("article", { name: "台北 ✈ 東京" }));
    const button = await tokyo.findByRole("button", { name: "開始追蹤" });
    await vi.waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);

    expect(await tokyo.findByRole("alert")).toHaveTextContent("目標價需大於 0");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
