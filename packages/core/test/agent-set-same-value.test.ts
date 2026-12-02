// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { numberInput } from "../src/components/number-input/number-input"
import { segmentedControl } from "../src/components/segmented-control/segmented-control"
import { slider } from "../src/components/slider/slider"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function mount(
  instance: { part: (name: string) => Parameters<typeof bind>[0] },
  slot: string,
  tag: string,
  label: string
) {
  const el = document.body.appendChild(document.createElement(tag))
  el.setAttribute("aria-label", label)
  cleanups.push(bind(instance.part(slot), el))
  return el
}

test("a setValue to the value a slider holds says so instead of a bare false", async () => {
  const volume = slider({ id: "volume", defaultValue: 50 })
  mount(volume, "root", "div", "Volume")
  cleanups.push(() => volume.destroy())
  const outcome = await createAgent().act({
    steps: [{ ref: "Volume", action: "setValue", args: [50] }],
  })
  expect(outcome.ok).toBe(true)
  expect(outcome.steps[0]?.result).toBe(
    "Volume is already 50, so nothing changed."
  )
})

test("a setValue to the text a number input already shows says so too", async () => {
  const seats = numberInput({ id: "seats", defaultValue: 12 })
  mount(seats, "control", "input", "Seats")
  cleanups.push(() => seats.destroy())
  const outcome = await createAgent().act({
    steps: [{ ref: "Seats", action: "setValue", args: [12] }],
  })
  expect(outcome.ok).toBe(true)
  expect(outcome.steps[0]?.result).toBe(
    "Seats is already 12, so nothing changed."
  )
})

test("a setValue the component turns down still fails the step", async () => {
  const view = segmentedControl({
    id: "view",
    defaultValue: "list",
    items: [
      { value: "list", label: "List" },
      { value: "grid", label: "Grid" },
    ],
    onValueChange: (_value: unknown, details: { cancel: () => void }) =>
      details.cancel(),
  })
  mount(view, "root", "div", "View")
  cleanups.push(() => view.destroy())
  const outcome = await createAgent().act({
    steps: [{ ref: "View", action: "setValue", args: ["grid"] }],
  })
  expect(outcome.ok).toBe(false)
  expect(outcome.error?.message).toMatch(/didn't take: it is still "list"/)
})
