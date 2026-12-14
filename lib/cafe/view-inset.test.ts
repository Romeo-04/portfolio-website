import { expect, it } from "vitest";
import { getViewInset, getViewLift, setViewInset, setViewLift, subscribeViewInset } from "@/lib/cafe/view-inset";

it("stores the sideways shift and the lift apart, and notifies only on change", () => {
  let calls = 0;
  const off = subscribeViewInset(() => calls++);
  setViewInset(10);
  setViewLift(120);
  setViewInset(10);
  setViewLift(120);
  expect([getViewInset(), getViewLift(), calls]).toEqual([10, 120, 2]);
  setViewInset(0);
  expect([getViewInset(), getViewLift(), calls]).toEqual([0, 120, 3]);
  setViewLift(0);
  off();
});
